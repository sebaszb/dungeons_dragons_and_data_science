export function narrateTurn(input: {
  actionLabel: string;
  success: boolean;
}) {
  const outcome = input.success ? "Success" : "Failure";
  return `Action taken: ${input.actionLabel}. ${outcome}.`;
}
