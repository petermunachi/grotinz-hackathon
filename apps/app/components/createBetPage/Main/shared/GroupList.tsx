import React, { JSXElementConstructor, ReactElement } from "react";
import { IoMdAddCircleOutline, IoMdClose } from "react-icons/io";
import { CSSTransition, TransitionGroup } from "react-transition-group";
import { Trans } from "@lingui/react/macro";
import styled from "styled-components";
import { boulder } from "styles/colors";

import { FormLabel, FormSubHeader } from "./FormWrapper";

const SCButton = styled.button`
  background-color: transparent;
  border: 0.2rem dashed rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.5);
  height: 3rem;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  transition: all 0.2s ease-out;

  svg {
    transition: all 0.2s ease-out;
  }

  &:hover {
    border: 0.2rem dashed rgba(255, 255, 255, 0.4);
    color: rgba(255, 255, 255, 0.7);

    svg {
      fill: rgba(255, 255, 255, 0.7);
    }
  }
`;

interface PropsI {
  children: ReactElement<any, string | JSXElementConstructor<any>>;
  options: any;
  setOptions: React.Dispatch<React.SetStateAction<any>> | ((value: any) => void);
  optionTitle: string;
  addButtonText: string;
  title?: string;
  minOptions?: number;
}

const GroupList = ({
  children,
  options,
  setOptions,
  title = "",
  optionTitle = "",
  addButtonText = "",
  minOptions = 1,
}: PropsI) => {
  const handleAddOption = () => {
    const newOptions = JSON.parse(JSON.stringify(options));
    setOptions([...newOptions, { title: "", id: `${ optionTitle }#${ Math.random() }` }]);
  };

  const handleRemoveOption = (i: number) => {
    const newOptions = JSON.parse(JSON.stringify(options));
    newOptions.splice(i, 1);
    setOptions(newOptions);
  };

  return (
    <section>
      {title ? <FormLabel isRequired>{title}</FormLabel> : ""}
      <ul className="mt-6">
        <TransitionGroup appear component={null}>
          {options?.length > 0
            ? options.map((option: any, i: number) => (
              <CSSTransition key={option.id} timeout={500} nodeRef={option.nodeRef} classNames="global-add-option">
                <li className="relative space-y-3 pb-8" ref={option.nodeRef}>
                  <header className="flex items-center justify-between">
                    <FormSubHeader className="!mb-0">
                      {optionTitle} #{i + 1}
                    </FormSubHeader>
                    {options.length > minOptions ? (
                      <button type="button" title="Group Button" onClick={() => handleRemoveOption(i)}>
                        <IoMdClose size={18} color={boulder} />
                      </button>
                    ) : (
                      ""
                    )}
                  </header>
                  {React.cloneElement(children, { option, i })}
                </li>
              </CSSTransition>
            ))
            : ""}
        </TransitionGroup>
      </ul>

      <SCButton type="button" onClick={handleAddOption}>
        <Trans>Add</Trans> {addButtonText}
        <IoMdAddCircleOutline color="rgba(255,255,255,0.5)" size={20} />
      </SCButton>
    </section>
  );
};

export default GroupList;
