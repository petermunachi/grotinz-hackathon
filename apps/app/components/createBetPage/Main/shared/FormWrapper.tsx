import { FormEvent, LabelHTMLAttributes } from "react";
import { FormikContextType, FormikProvider } from "formik";

interface PropsI {
  children: React.ReactNode;
  formik: FormikContextType<any>;
  onSubmit: (e?: FormEvent<HTMLFormElement> | undefined) => void;
}

interface FormLabelI extends LabelHTMLAttributes<HTMLLabelElement> {
  children: React.ReactNode;
  className?: string;
  isRequired?: boolean;
}

interface FormHeaderI {
  children: React.ReactNode;
  className?: string;
  isRequired?: boolean;
}

export const FormLabel = ({ children, className = "", isRequired, ...rest }: FormLabelI) => {
  return (
    <label className={`mb-3 block font-semibold capitalize text-deepGray ${ className }`} {...rest}>
      {children}
      {isRequired && <Required />}
    </label>
  );
};

export const FormHeader = ({ children, className = "", isRequired }: FormHeaderI) => {
  return (
    <h5 className={`mb-3 block font-semibold capitalize text-deepGray ${ className }`}>
      {children}
      {isRequired && <Required />}
    </h5>
  );
};

export const FormSubHeader = ({ children, className = "", isRequired }: FormHeaderI) => {
  return (
    <h6 className={`mb-3 block text-sm capitalize text-deepGray ${ className }`}>
      {children}
      {isRequired && <Required />}
    </h6>
  );
};

export const Required = () => {
  return (
    <span aria-label="required" className="ml-[0.125rem] text-red brightness-110">
      *
    </span>
  );
};

const FormWrapper = ({ children, formik, onSubmit }: PropsI) => {
  return (
    <FormikProvider value={formik}>
      <form onSubmit={onSubmit} className="h-fit min-h-[22rem] w-full space-y-8 md:w-[22rem]">
        {children}
      </form>
    </FormikProvider>
  );
};

export default FormWrapper;
