import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex justify-center items-center h-full w-full">
      <SignIn
        fallbackRedirectUrl="/dashboard"
        signUpFallbackRedirectUrl="/onboarding/profile"
        appearance={{
          variables: {
            colorPrimary: "#101010",
            colorBackground: "#EFEDE8",
            colorNeutral: "#101010",
            borderRadius: "0px",
            fontFamily: "var(--font-archivo), system-ui, sans-serif",
          },
          elements: {
            rootBox: "mx-auto w-full",
            card: "bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none shadow-none w-full max-w-md",
            headerTitle: "text-[#101010] font-extrabold uppercase tracking-[-0.02em] text-2xl",
            headerSubtitle: "text-[#4A4741] text-sm",
            formButtonPrimary: "bg-[#101010] hover:bg-[#2E2E2E] text-[#EFEDE8] rounded-none uppercase tracking-[0.2em] text-[11px] font-medium shadow-none transition-colors",
            formFieldInput: "bg-transparent border border-[rgba(16,16,16,0.18)] rounded-none text-[#101010] placeholder:text-[#8A8781] focus:border-[#101010] focus:ring-0 shadow-none",
            formFieldLabel: "text-[#4A4741] text-[10px] font-medium uppercase tracking-[0.22em]",
            dividerLine: "bg-[rgba(16,16,16,0.14)]",
            dividerText: "text-[#8A8781] text-[10px] uppercase tracking-[0.2em]",
            socialButtonsBlockButton: "border border-[rgba(16,16,16,0.14)] bg-[#E4E1DC] text-[#101010] hover:bg-[#DCD9D3] hover:border-[#101010] rounded-none shadow-none transition-colors",
            socialButtonsBlockButtonText: "font-medium uppercase tracking-[0.14em] text-[11px]",
            footerActionText: "text-[#4A4741]",
            footerActionLink: "text-[#101010] underline underline-offset-4 hover:text-[#4A4741] font-medium",
            identityPreview: "bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none",
            formResendCodeLink: "text-[#101010] underline",
            alert: "bg-[#DCD9D3] border border-[#101010] rounded-none text-[#101010]",
          },
        }}
      />
    </div>
  );
}
