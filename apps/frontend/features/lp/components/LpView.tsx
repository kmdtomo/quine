import { LpContent } from "./LpContent";

type LpViewProps = {
  initialSignupOpen?: boolean;
  signupCloseHref?: string;
};

export function LpView({ initialSignupOpen, signupCloseHref }: LpViewProps) {
  return (
    <LpContent
      initialSignupOpen={initialSignupOpen}
      signupCloseHref={signupCloseHref}
    />
  );
}
