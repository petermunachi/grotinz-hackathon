import notify from "utils/notify";
import { LogType } from "utils/types.type";

interface PropsI {
  error: Error;
}

export const handleErrorHandler = (error: Error, info: { componentStack: string; }) => {
  notify(`Error from Error Boundry ${ error }, Info: ${ info }`, LogType.ERROR);
};

const ErrorFallback = ({ error }: PropsI) => {
  return (
    <section role="alert" className="flex h-screen w-full flex-col items-center justify-center bg-white">
      <h4 className="text-xl">
        <p>Something went wrong...</p>
      </h4>
      <details className="error-details">
        <summary>
          <p>Click for error details</p>
        </summary>
        <li>{error.message}</li>
      </details>
    </section>
  );
};

export default ErrorFallback;
