"""
Gemini AI Provider.

Implements the AIProvider interface using Google's Gemini SDK.
Supports vision analysis, text generation, JSON generation, and chat with tool-calling.
"""

import asyncio
import json
import logging
from typing import Any

from google import genai
from google.genai import types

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


class GeminiProvider(AIProvider):
    """Implementation of AI provider backend using Google's Gemini SDK."""

    def __init__(self, api_key: str | None = None):
        key = api_key or settings.GEMINI_API_KEY
        self.client = genai.Client(api_key=key) if key else None
        self.model_name = "gemini-3.5-flash-lite"

    async def analyze_clothing_image(
        self,
        image_data: bytes,
        mime_type: str,
    ) -> tuple[AIClothingExtraction, dict]:
        """
        Sends the image to Gemini to extract clothing metadata.
        Uses structured outputs (Pydantic schema).
        """
        logger.info(f"Analyzing image with {self.model_name}")

        if not self.client:
            raise ValueError("Gemini API key is not configured.")

        # Prepare the image part
        image_part = types.Part.from_bytes(
            data=image_data,
            mime_type=mime_type,
        )

        # Request structured output using Pydantic schema
        response = await asyncio.to_thread(
            self.client.models.generate_content,
            model=self.model_name,
            contents=[image_part, "Analyze this clothing item."],
            config=types.GenerateContentConfig(
                system_instruction=CLOTHING_ANALYSIS_SYSTEM_PROMPT,
                response_mime_type="application/json",
                response_schema=AIClothingExtraction,
                temperature=0.1,
            ),
        )

        json_text = response.text
        if not json_text:
            raise ValueError("Received empty response from Gemini")

        extraction = AIClothingExtraction.model_validate_json(json_text)

        # Calculate backend confidence
        backend_conf = calculate_backend_confidence(extraction.model_dump())
        final_confidence = int((extraction.confidence_score + backend_conf) // 2)
        extraction.confidence_score = final_confidence

        logger.info(f"Successfully analyzed image. Final confidence: {final_confidence}")

        usage_meta = response.usage_metadata
        usage = extract_usage(
            usage_meta.prompt_token_count if usage_meta else None,
            usage_meta.candidates_token_count if usage_meta else None,
            usage_meta.total_token_count if usage_meta else None,
            self.model_name,
        )
        return extraction, usage

    async def generate_text(
        self,
        prompt: str,
        system_instruction: str = "",
        temperature: float = 0.7,
        timeout: float = 5.0,
    ) -> tuple[str, dict]:
        """Generate plain text using Gemini."""
        if not self.client:
            raise ValueError("Gemini API key is not configured.")

        config = types.GenerateContentConfig(temperature=temperature)
        if system_instruction:
            config = types.GenerateContentConfig(
                system_instruction=system_instruction,
                temperature=temperature,
            )

        def _generate():
            resp = self.client.models.generate_content(
                model=self.model_name,
                contents=prompt,
                config=config,
            )
            return resp

        response = await asyncio.wait_for(
            asyncio.to_thread(_generate),
            timeout=timeout,
        )
        usage_meta = response.usage_metadata
        usage = extract_usage(
            usage_meta.prompt_token_count if usage_meta else None,
            usage_meta.candidates_token_count if usage_meta else None,
            usage_meta.total_token_count if usage_meta else None,
            self.model_name,
        )
        return (response.text or "").strip(), usage

    async def generate_json(
        self,
        prompt: str,
        system_instruction: str = "",
        temperature: float = 0.7,
        timeout: float = 5.0,
    ) -> tuple[dict, dict]:
        """Generate JSON using Gemini's response_mime_type."""
        if not self.client:
            raise ValueError("Gemini API key is not configured.")

        config_kwargs: dict[str, Any] = {
            "temperature": temperature,
            "response_mime_type": "application/json",
        }
        if system_instruction:
            config_kwargs["system_instruction"] = system_instruction

        def _generate():
            return self.client.models.generate_content(
                model=self.model_name,
                contents=prompt,
                config=types.GenerateContentConfig(**config_kwargs),
            )

        response = await asyncio.wait_for(
            asyncio.to_thread(_generate),
            timeout=timeout,
        )
        usage_meta = response.usage_metadata
        usage = extract_usage(
            usage_meta.prompt_token_count if usage_meta else None,
            usage_meta.candidates_token_count if usage_meta else None,
            usage_meta.total_token_count if usage_meta else None,
            self.model_name,
        )
        if not response.text:
            return {}, usage
        clean_json = strip_code_fences(response.text)

        try:
            return json.loads(clean_json), usage
        except json.JSONDecodeError:
            logger.error("Failed to parse JSON from AI provider.")
            return {}, usage

    async def generate_chat_response(
        self,
        messages: list[dict[str, Any]],
        system_instruction: str = "",
        tools: list[dict[str, Any]] | None = None,
        temperature: float = 0.4,
        timeout: float = 10.0,
    ) -> tuple[dict[str, Any], dict]:
        """
        Generate a chat response with optional tool-calling using Gemini.

        Accepts messages in OpenAI-compatible format and converts them to Gemini's
        native types.Content format internally.

        Returns normalized: {"text": str|None, "function_calls": [{"name": ..., "args": ...}]|None}
        """
        if not self.client:
            raise ValueError("Gemini API key is not configured.")

        # Convert OpenAI-format messages -> Gemini types.Content
        gemini_contents = []
        for msg in messages:
            role = "model" if msg["role"] == "assistant" else "user"
            parts = [types.Part.from_text(text=msg["content"])]
            gemini_contents.append(types.Content(role=role, parts=parts))

        # Convert OpenAI-format tools -> Gemini types.Tool
        gemini_tools = None
        if tools:
            func_declarations = []
            for tool in tools:
                func = tool.get("function", {})
                params = func.get("parameters")
                gemini_params = None
                if params:
                    properties = {}
                    for prop_name, prop_def in params.get("properties", {}).items():
                        properties[prop_name] = types.Schema(
                            type=types.Type.STRING,
                            description=prop_def.get("description", ""),
                        )
                    gemini_params = types.Schema(
                        type=types.Type.OBJECT,
                        properties=properties,
                        required=params.get("required", []),
                    )

                func_declarations.append(
                    types.FunctionDeclaration(
                        name=func.get("name", ""),
                        description=func.get("description", ""),
                        parameters=gemini_params,
                    )
                )
            gemini_tools = [types.Tool(function_declarations=func_declarations)]

        config_kwargs: dict[str, Any] = {"temperature": temperature}
        if system_instruction:
            config_kwargs["system_instruction"] = system_instruction
        if gemini_tools:
            config_kwargs["tools"] = gemini_tools

        def _call():
            return self.client.models.generate_content(
                model=self.model_name,
                contents=gemini_contents,
                config=types.GenerateContentConfig(**config_kwargs),
            )

        response = await asyncio.wait_for(
            asyncio.to_thread(_call),
            timeout=timeout,
        )

        # Normalize response
        result: dict[str, Any] = {"text": None, "function_calls": None}

        if response.function_calls:
            result["function_calls"] = [
                {"name": fc.name, "args": dict(fc.args) if fc.args else {}}
                for fc in response.function_calls
            ]

        if response.text:
            result["text"] = response.text

        usage_meta = response.usage_metadata
        usage = extract_usage(
            usage_meta.prompt_token_count if usage_meta else None,
            usage_meta.candidates_token_count if usage_meta else None,
            usage_meta.total_token_count if usage_meta else None,
            self.model_name,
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
gemini_provider = GeminiProvider()
