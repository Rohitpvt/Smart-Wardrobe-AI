"""
NVIDIA NIM AI Provider.

Implements the AIProvider interface using NVIDIA NIM's OpenAI-compatible API.
Uses the `openai` Python SDK pointed at NVIDIA's cloud endpoint.

Models:
  - Text/JSON/Chat: meta/llama-3.3-70b-instruct
  - Vision/Image:   microsoft/phi-4-multimodal-instruct
"""

import asyncio
import base64
import json
import logging
from typing import Any

from app.core.config import settings
from app.services.ai.provider import AIProvider
from app.services.ai.provider_helpers import (
    build_accessories_prompt,
    build_outfit_explanation_prompt,
    calculate_backend_confidence,
    extract_usage,
    strip_code_fences,
)
from app.services.ai.schemas import AIClothingExtraction
from app.services.ai.prompts import CLOTHING_ANALYSIS_SYSTEM_PROMPT

logger = logging.getLogger(__name__)

NVIDIA_BASE_URL = "https://integrate.api.nvidia.com/v1"


class NvidiaProvider(AIProvider):
    """Implementation of AI provider backend using NVIDIA NIM."""

    def __init__(self):
        self.client = None
        self.text_model = "meta/llama-3.3-70b-instruct"
        self.vision_model = "microsoft/phi-4-multimodal-instruct"

        if settings.NVIDIA_API_KEY:
            try:
                from openai import OpenAI
                self.client = OpenAI(
                    base_url=NVIDIA_BASE_URL,
                    api_key=settings.NVIDIA_API_KEY,
                )
            except ImportError:
                logger.warning("openai package not installed. NVIDIA provider unavailable.")

    async def analyze_clothing_image(
        self,
        image_data: bytes,
        mime_type: str,
    ) -> tuple[AIClothingExtraction, dict]:
        """
        Analyze a clothing image using NVIDIA's VLM (phi-4-multimodal-instruct).
        Encodes the image as base64 and sends via OpenAI-compatible chat completion.
        """
        logger.info(f"[NVIDIA] Analyzing image with {self.vision_model}")

        if not self.client:
            raise ValueError("NVIDIA API key is not configured.")

        b64_image = base64.b64encode(image_data).decode("utf-8")
        data_uri = f"data:{mime_type};base64,{b64_image}"

        prompt_text = (
            "Analyze this clothing item. "
            "Return ONLY valid JSON matching this schema: "
            '{"name": str, "category": "TOPWEAR"|"BOTTOMWEAR"|"FOOTWEAR"|"OUTERWEAR"|"ACCESSORY"|null, '
            '"clothing_type": str|null, "color": str|null, "pattern": str|null, '
            '"material": str|null, "season": "SUMMER"|"WINTER"|"SPRING"|"AUTUMN"|"ALL_SEASON"|null, '
            '"brand": str|null, "confidence_score": int (0-100)}'
        )

        response = await asyncio.wait_for(
            asyncio.to_thread(
                self.client.chat.completions.create,
                model=self.vision_model,
                messages=[
                    {"role": "system", "content": CLOTHING_ANALYSIS_SYSTEM_PROMPT},
                    {
                        "role": "user",
                        "content": [
                            {"type": "image_url", "image_url": {"url": data_uri}},
                            {"type": "text", "text": prompt_text},
                        ],
                    },
                ],
                max_tokens=512,
                temperature=0.1,
            ),
            timeout=15.0,
        )

        json_content = response.choices[0].message.content or ""
        try:
            clean = strip_code_fences(json_content)
            extraction = AIClothingExtraction.model_validate_json(clean)
        except Exception as e:
            logger.error(f"NVIDIA vision parsing failed: {str(e)}. Body: {json_content}")
            raise

        # Apply backend confidence adjustment
        backend_conf = calculate_backend_confidence(extraction.model_dump())
        extraction.confidence_score = int((extraction.confidence_score + backend_conf) // 2)

        logger.info(f"Successfully analyzed image with NVIDIA. Confidence: {extraction.confidence_score}")

        resp_usage = getattr(response, "usage", None)
        usage = extract_usage(
            resp_usage.prompt_tokens if resp_usage else None,
            resp_usage.completion_tokens if resp_usage else None,
            resp_usage.total_tokens if resp_usage else None,
            self.vision_model,
        )
        return extraction, usage

    async def generate_text(
        self,
        prompt: str,
        system_instruction: str = "",
        temperature: float = 0.7,
        timeout: float = 5.0,
    ) -> tuple[str, dict]:
        """Generate plain text using NVIDIA NIM."""
        if not self.client:
            raise ValueError("NVIDIA API key is not configured.")

        messages = []
        if system_instruction:
            messages.append({"role": "system", "content": system_instruction})
        messages.append({"role": "user", "content": prompt})

        response = await asyncio.wait_for(
            asyncio.to_thread(
                self.client.chat.completions.create,
                model=self.text_model,
                messages=messages,
                temperature=temperature,
                max_tokens=1024,
            ),
            timeout=timeout,
        )
        
        resp_usage = getattr(response, "usage", None)
        usage = extract_usage(
            resp_usage.prompt_tokens if resp_usage else None,
            resp_usage.completion_tokens if resp_usage else None,
            resp_usage.total_tokens if resp_usage else None,
            self.text_model,
        )
        return (response.choices[0].message.content or "").strip(), usage

    async def generate_json(
        self,
        prompt: str,
        system_instruction: str = "",
        temperature: float = 0.7,
        timeout: float = 5.0,
    ) -> tuple[dict, dict]:
        """Generate JSON using NVIDIA NIM with JSON-mode prompting."""
        if not self.client:
            raise ValueError("NVIDIA API key is not configured.")

        messages = []
        sys_msg = (system_instruction or "") + "\nYou MUST respond with ONLY valid JSON. No markdown, no explanations."
        messages.append({"role": "system", "content": sys_msg.strip()})
        messages.append({"role": "user", "content": prompt})

        response = await asyncio.wait_for(
            asyncio.to_thread(
                self.client.chat.completions.create,
                model=self.text_model,
                messages=messages,
                temperature=temperature,
                max_tokens=1024,
                response_format={"type": "json_object"}
            ),
            timeout=timeout,
        )
        
        resp_usage = getattr(response, "usage", None)
        usage = extract_usage(
            resp_usage.prompt_tokens if resp_usage else None,
            resp_usage.completion_tokens if resp_usage else None,
            resp_usage.total_tokens if resp_usage else None,
            self.text_model,
        )

        content = response.choices[0].message.content
        if not content:
            return {}, usage

        clean_json = strip_code_fences(content)
        try:
            return json.loads(clean_json), usage
        except json.JSONDecodeError:
            logger.error("Failed to parse JSON from NVIDIA provider.")
            return {}, usage

    async def generate_chat_response(
        self,
        messages: list[dict[str, Any]],
        system_instruction: str = "",
        tools: list[dict[str, Any]] | None = None,
        temperature: float = 0.4,
        timeout: float = 10.0,
    ) -> tuple[dict[str, Any], dict]:
        """Generate a chat response with optional tool-calling using NVIDIA NIM."""
        if not self.client:
            raise ValueError("NVIDIA API key is not configured.")

        api_messages = []
        if system_instruction:
            api_messages.append({"role": "system", "content": system_instruction})
        api_messages.extend(messages)

        call_kwargs: dict[str, Any] = {
            "model": self.text_model,
            "messages": api_messages,
            "temperature": temperature,
            "max_tokens": 2048,
        }
        if tools:
            call_kwargs["tools"] = tools
            call_kwargs["tool_choice"] = "auto"

        response = await asyncio.wait_for(
            asyncio.to_thread(self.client.chat.completions.create, **call_kwargs),
            timeout=timeout,
        )

        msg = response.choices[0].message
        result: dict[str, Any] = {"text": msg.content if msg.content else None, "function_calls": None}

        if msg.tool_calls:
            result["function_calls"] = [
                {"name": tc.function.name, "args": json.loads(tc.function.arguments)}
                for tc in msg.tool_calls
            ]

        resp_usage = getattr(response, "usage", None)
        usage = extract_usage(
            resp_usage.prompt_tokens if resp_usage else None,
            resp_usage.completion_tokens if resp_usage else None,
            resp_usage.total_tokens if resp_usage else None,
            self.text_model,
        )
        return result, usage

    async def generate_outfit_explanation(
        self,
        top_name: str,
        bottom_name: str,
        footwear_name: str,
        occasion: str,
        weather: dict | None,
        scores: dict | None,
        style_dna: str | None = None,
        rotation_context: str | None = None,
    ) -> tuple[str, dict]:
        prompt = build_outfit_explanation_prompt(
            top_name=top_name,
            bottom_name=bottom_name,
            footwear_name=footwear_name,
            occasion=occasion,
            weather=weather,
            scores=scores,
            style_dna=style_dna,
            rotation_context=rotation_context,
        )
        return await self.generate_text(prompt=prompt, temperature=0.7, timeout=1.5)

    async def generate_outfit_completion_accessories(
        self,
        top_name: str,
        bottom_name: str,
        footwear_name: str,
        outerwear_name: str | None,
        anchor_type: str,
        styling_preference: str,
    ) -> tuple[dict, dict]:
        prompt = build_accessories_prompt(
            top_name=top_name,
            bottom_name=bottom_name,
            footwear_name=footwear_name,
            outerwear_name=outerwear_name,
            anchor_type=anchor_type,
            styling_preference=styling_preference,
        )
        return await self.generate_json(prompt=prompt, temperature=0.7, timeout=3.0)


# Singleton instance
nvidia_provider = NvidiaProvider()
