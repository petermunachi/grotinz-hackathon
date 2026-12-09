import React from "react";
import { BsPlusSquare } from "react-icons/bs";
import { IoShareOutline } from "react-icons/io5";
import Image from "next/legacy/image";
import { useAppDispatch, useAppSelector } from "redux/store";
import styled from "styled-components";
import getImageUrl from "utils/getImageUrl";

import { webAppReducerActions } from "components/ducks";

import BorderButton from "../Buttons/BorderButton";
import GeneralModal from "../Modals/GeneralModal";

import PWADesktopInfo from "./PWADesktopInfo";

const SCCircle = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid black;
  border-radius: 50%;
  min-width: 2rem;
  max-width: 2rem;
  min-height: 2rem;
  max-height: 2rem;
  margin: 1rem auto;
`;

const SCSpan = styled.span`
  display: inline-block;
  vertical-align: middle;
  font-weight: 600;
`;

interface ModalPropsI {
  children: React.ReactNode;
  handleClose: () => void;
}

const ModalContainer = ({ children, handleClose }: ModalPropsI) => {
  const isShowPwaModal = useAppSelector((state) => state.webAppReducer.isShowPwaModal);

  return (
    <GeneralModal
      handleClose={handleClose}
      isOpen={isShowPwaModal}
      className="text-center md:max-w-[35rem] pt-5"
      header={<h2 className="text-center text-2xl font-bold">Grotinz App</h2>}
      bodyClassName="overflow-auto"
      portalClassName="z-[951]"
    >
      {children}
    </GeneralModal>
  );
};

const SafariModal = () => {
  const dispatch = useAppDispatch();

  const handleClosePWAModal = () => {
    dispatch(webAppReducerActions.setShowPwaModal(false));
  };

  return (
    <ModalContainer handleClose={handleClosePWAModal}>
      <div className="relative mx-auto h-16 w-16">
        <Image
          src={getImageUrl("/imgs/grotinz-logo.png", true)}
          alt="Grotinz LOGO"
          layout="fill"
        />
      </div>
      <p className="mx-auto mt-4 max-w-[20rem] text-center text-xl opacity-80 md:text-2xl">
        Here&#39;s how to install the Grotinz PWA App on your iPhone.
      </p>
      <PWADesktopInfo />
      <ol className="my-8 space-y-6 text-center text-base md:px-16">
        <li>
          <SCCircle>1</SCCircle>
          <p>
            Tap on the <SCSpan> Share button</SCSpan>{" "}
            <SCSpan>
              <IoShareOutline size={25} className="-mt-1 ml-2" />
            </SCSpan>{" "}
            <br />
            at the bottom of the browser window.
          </p>
        </li>
        <li>
          <SCCircle>2</SCCircle>
          Click on <SCSpan>Add to home screen</SCSpan>{" "}
          <SCSpan>
            <BsPlusSquare size={20} className="ml-2" />
          </SCSpan>
        </li>
        <li>
          <SCCircle>3</SCCircle>
          Click <SCSpan>Add</SCSpan> to complete the installation.
        </li>
      </ol>
      <BorderButton
        className="mx-auto h-10 max-w-[15rem] text-sm w-full"
        onClick={handleClosePWAModal}
      >
        Okay
      </BorderButton>
    </ModalContainer>
  );
};

export default SafariModal;
