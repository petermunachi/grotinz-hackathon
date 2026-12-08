import { Trans } from "@lingui/react/macro";
const Footer = () => {

  return (
    <footer className="sticky bottom-0 text-center p-5 text-xs font-light text-[#929292] whitespace-normal">
      <Trans>
        By connecting your wallet, creating an account and placing bet you agree the{" "}
        <a
          href={`#`}
          title={`Terms`}
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2"
        >
          Terms and Conditions
        </a>{" "}
        and{" "}
          <a
            href={`#`}
            title={`Terms`}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2"
            >
            Privacy Policy
          </a>{" "}
          agreement and attest you are not a U.S. person, are not located in the U.S. and are not the resident of or located in a restricted jurisdiction.
      </Trans>
    </footer>
  );
};

export default Footer;
