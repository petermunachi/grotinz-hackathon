import React from "react";
import { Trans } from "@lingui/react/macro";
import { useFormikContext } from "formik";

import { OpponentI } from "components/shared/Types.type";

import GroupList from "../../shared/GroupList";
import { FormikValuesI, HTMLInputEvent } from "..";

import ImageBox from "./ImageBox";

interface ImageInputI {
  handleChange: (event: HTMLInputEvent, index: number) => void;
  i: number;
  option: OpponentI;
}

const ImageInput = ({ handleChange, i, option }: ImageInputI) => {
  return <ImageBox handleChange={(e) => handleChange(e, i)} imageSrc={option.image} />;
};

interface PropsI {
  handleUploadImage: (e: HTMLInputEvent, i: number) => void;
}

const MultipleOpponents = ({ handleUploadImage }: PropsI) => {
  const formik = useFormikContext<FormikValuesI>();

  return (
    <>
      <GroupList
        optionTitle="Opponent"
        setOptions={(value) => formik.setFieldValue("opponents", value)}
        options={formik?.values.opponents}
        addButtonText="Opponents"
      >
        {/* @ts-ignore */}
        <ImageInput handleChange={handleUploadImage} />
      </GroupList>
      <p className="my-3 mb-4 text-center text-xs text-deepGray">
        <Trans>
          Only JPG, JPEG, PNG, GIF & WEBP files are acceptable
        </Trans>
      </p>
    </>
  );
};

export default MultipleOpponents;
