// Auto-generated from pulse-illustration-library.html — do not edit by hand.
export type IllustrationStatus = "none" | "success" | "pending" | "error" | "info";
export type IllustrationCategory = "lending" | "application" | "payments" | "account" | "system" | "staff" | "engagement";

export interface IllustrationMeta {
  id: string;         // kebab name used by the component
  name: string;       // human label
  use: string;        // when to use
  status: IllustrationStatus;
  category: IllustrationCategory;
  file: string;       // filename under /public/illustrations/
}

export const CATEGORIES: Record<IllustrationCategory, { label: string }> = {
  lending: { label: "Lending decisions" },
  application: { label: "Application steps" },
  payments: { label: "Payments & servicing" },
  account: { label: "Account & security" },
  system: { label: "System states" },
  staff: { label: "Credit union staff" },
  engagement: { label: "Engagement" },
};

export const ILLUSTRATIONS: IllustrationMeta[] = [
  { id: "lending-eligibility-check", name: "Eligibility check", use: "Running a soft credit check", status: "none", category: "lending", file: "pulse-illus-lending-eligibility-check.svg" },
  { id: "lending-curating-offers", name: "Curating offers", use: "Finding the best offers", status: "none", category: "lending", file: "pulse-illus-lending-curating-offers.svg" },
  { id: "lending-pre-qualified", name: "Pre-qualified", use: "Member pre-qualifies", status: "success", category: "lending", file: "pulse-illus-lending-pre-qualified.svg" },
  { id: "lending-approved", name: "Approved", use: "Loan approved", status: "success", category: "lending", file: "pulse-illus-lending-approved.svg" },
  { id: "lending-conditionally-approved", name: "Conditionally approved", use: "Approved with conditions", status: "pending", category: "lending", file: "pulse-illus-lending-conditionally-approved.svg" },
  { id: "lending-under-review", name: "Under review", use: "Manual underwriting", status: "pending", category: "lending", file: "pulse-illus-lending-under-review.svg" },
  { id: "lending-declined", name: "Declined", use: "Application declined", status: "error", category: "lending", file: "pulse-illus-lending-declined.svg" },
  { id: "lending-no-offers-available", name: "No offers available", use: "No matching products", status: "none", category: "lending", file: "pulse-illus-lending-no-offers-available.svg" },
  { id: "lending-offer-expired", name: "Offer expired", use: "Offer passed its expiry date", status: "pending", category: "lending", file: "pulse-illus-lending-offer-expired.svg" },
  { id: "lending-rate-locked", name: "Rate locked", use: "Rate secured for a period", status: "success", category: "lending", file: "pulse-illus-lending-rate-locked.svg" },
  { id: "application-loan-application-form", name: "Loan application form", use: "Start or continue an application", status: "none", category: "application", file: "pulse-illus-application-loan-application-form.svg" },
  { id: "application-upload-documents", name: "Upload documents", use: "Prompt to add files", status: "none", category: "application", file: "pulse-illus-application-upload-documents.svg" },
  { id: "application-document-verified", name: "Document verified", use: "File accepted", status: "success", category: "application", file: "pulse-illus-application-document-verified.svg" },
  { id: "application-document-rejected", name: "Document rejected", use: "File unreadable or invalid", status: "error", category: "application", file: "pulse-illus-application-document-rejected.svg" },
  { id: "application-identity-verification", name: "Identity / KYC verification", use: "ID check step", status: "none", category: "application", file: "pulse-illus-application-identity-verification.svg" },
  { id: "application-income-verification", name: "Income verification", use: "Link a bank account", status: "none", category: "application", file: "pulse-illus-application-income-verification.svg" },
  { id: "application-co-applicant-invite", name: "Co-applicant invite", use: "Add a joint applicant", status: "none", category: "application", file: "pulse-illus-application-co-applicant-invite.svg" },
  { id: "application-e-sign", name: "E-sign", use: "Sign the loan agreement", status: "none", category: "application", file: "pulse-illus-application-e-sign.svg" },
  { id: "application-funds-sent", name: "Funds sent", use: "Disbursement complete", status: "success", category: "application", file: "pulse-illus-application-funds-sent.svg" },
  { id: "payments-payment-due", name: "Payment due", use: "Upcoming payment reminder", status: "none", category: "payments", file: "pulse-illus-payments-payment-due.svg" },
  { id: "payments-payment-successful", name: "Payment successful", use: "Payment received", status: "success", category: "payments", file: "pulse-illus-payments-payment-successful.svg" },
  { id: "payments-payment-failed", name: "Payment failed", use: "Payment declined", status: "error", category: "payments", file: "pulse-illus-payments-payment-failed.svg" },
  { id: "payments-autopay-set-up", name: "Autopay set up", use: "Recurring payment turned on", status: "success", category: "payments", file: "pulse-illus-payments-autopay-set-up.svg" },
  { id: "payments-loan-paid-off", name: "Loan paid off", use: "Loan closed", status: "success", category: "payments", file: "pulse-illus-payments-loan-paid-off.svg" },
  { id: "account-secure-login", name: "Secure login", use: "Sign-in screen", status: "none", category: "account", file: "pulse-illus-account-secure-login.svg" },
  { id: "account-otp-sent", name: "OTP sent", use: "Code sent to phone or email", status: "none", category: "account", file: "pulse-illus-account-otp-sent.svg" },
  { id: "account-session-expired", name: "Session expired", use: "Signed out for inactivity", status: "pending", category: "account", file: "pulse-illus-account-session-expired.svg" },
  { id: "account-account-locked", name: "Account locked", use: "Too many sign-in attempts", status: "error", category: "account", file: "pulse-illus-account-account-locked.svg" },
  { id: "account-privacy-consent", name: "Privacy / consent", use: "Data or credit-pull consent", status: "none", category: "account", file: "pulse-illus-account-privacy-consent.svg" },
  { id: "account-access-denied", name: "Access denied", use: "No permission to view (403)", status: "error", category: "account", file: "pulse-illus-account-access-denied.svg" },
  { id: "system-empty-state", name: "Empty state", use: "No data yet", status: "none", category: "system", file: "pulse-illus-system-empty-state.svg" },
  { id: "system-no-search-results", name: "No search results", use: "Filters or search return nothing", status: "none", category: "system", file: "pulse-illus-system-no-search-results.svg" },
  { id: "system-page-not-found", name: "Page not found", use: "Broken link or missing page (404)", status: "none", category: "system", file: "pulse-illus-system-page-not-found.svg" },
  { id: "system-error", name: "Error", use: "Something went wrong", status: "error", category: "system", file: "pulse-illus-system-error.svg" },
  { id: "system-offline", name: "Offline", use: "No connection", status: "pending", category: "system", file: "pulse-illus-system-offline.svg" },
  { id: "system-loading", name: "Loading / processing", use: "Waiting on a result", status: "info", category: "system", file: "pulse-illus-system-loading.svg" },
  { id: "system-success-saved", name: "Success / saved", use: "Changes saved", status: "success", category: "system", file: "pulse-illus-system-success-saved.svg" },
  { id: "system-maintenance", name: "Maintenance", use: "Planned downtime", status: "none", category: "system", file: "pulse-illus-system-maintenance.svg" },
  { id: "system-coming-soon", name: "Coming soon", use: "Feature not live yet", status: "none", category: "system", file: "pulse-illus-system-coming-soon.svg" },
  { id: "staff-review-queue-empty", name: "Review queue empty", use: "Nothing to underwrite", status: "none", category: "staff", file: "pulse-illus-staff-review-queue-empty.svg" },
  { id: "staff-decision-override", name: "Decision override", use: "Manual decision applied", status: "pending", category: "staff", file: "pulse-illus-staff-decision-override.svg" },
  { id: "staff-report-ready", name: "Report ready", use: "Export finished", status: "success", category: "staff", file: "pulse-illus-staff-report-ready.svg" },
  { id: "staff-model-running", name: "Model running", use: "AI decisioning in progress", status: "info", category: "staff", file: "pulse-illus-staff-model-running.svg" },
  { id: "engagement-welcome-back", name: "Welcome back", use: "Resume an application", status: "none", category: "engagement", file: "pulse-illus-engagement-welcome-back.svg" },
  { id: "engagement-notifications", name: "Notifications", use: "New or no alerts", status: "none", category: "engagement", file: "pulse-illus-engagement-notifications.svg" },
  { id: "engagement-rewards", name: "Rewards", use: "Perks and member benefits", status: "none", category: "engagement", file: "pulse-illus-engagement-rewards.svg" },
  { id: "engagement-help-chat", name: "Help / support chat", use: "Get help", status: "none", category: "engagement", file: "pulse-illus-engagement-help-chat.svg" },
];

export const ILLUSTRATION_BY_ID: Record<string, IllustrationMeta> = Object.fromEntries(ILLUSTRATIONS.map(i => [i.id, i]));

export type IllustrationId = typeof ILLUSTRATIONS[number]["id"];
