import React, { InputHTMLAttributes } from "react";

const FormInput = ({ className = "", ...rest }: InputHTMLAttributes<HTMLInputElement>) => {
  return <input className={`w-full rounded-md border border-black/40 p-4 ${ className }`} {...rest} />;
};

export default FormInput;
