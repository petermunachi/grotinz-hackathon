import { useState } from "react";
import { toast } from "react-toastify";
import { useFormikContext } from "formik";
import { Opponent } from "lib/graph";
import { toBase64 } from "utils/helpers";
import notify from "utils/notify";
import { LogType } from "utils/types.type";

import { LocalOpponentI } from "components/createBetPage/ducks";

import { FormikValuesI } from "..";

import MultipleOpponents from "./MultipleOpponents";

export interface HTMLInputEvent extends React.ChangeEvent<HTMLInputElement> {
  target: HTMLInputElement & EventTarget;
}

const Opponents = () => {
  const formik = useFormikContext<FormikValuesI>();
  const [imagesSrc, setImagesSrc] = useState<HTMLImageElement[]>([]);

  const handleSetOpponents = (newOpponents: (Opponent | LocalOpponentI)[]) => {
    formik.setFieldValue("opponents", newOpponents);
  };

  const handleUploadImage = async (e: HTMLInputEvent, index: number) => {
    e.preventDefault();
    const newImagesSrc = [...JSON.parse(JSON.stringify(imagesSrc))];
    if (e.target && e.target.files && e.target.files[0]) {
      const { size, type } = e.target.files[0];
      if (!type.toLowerCase().match(/image\/(jpg|jpeg|png|gif|webp)$/)) {
        toast.error("Selected file image must be jpg, jpeg, png, gif or webp image only");
        return;
      }

      if (size / 1000 <= 400) {
        try {
          newImagesSrc[index] = await toBase64(e.target.files[0]);
          setImagesSrc(newImagesSrc);
        } catch (error: any) {
          toast.error("We can't handle this image");
          notify(`Converting image to base64 failed with: ${ error.toString() }`, LogType.ERROR);
        }

        const newOpponents = [...formik?.values.opponents];
        newOpponents[index] = {
          ...newOpponents[index],
          image: newImagesSrc[index],
        };
        handleSetOpponents(newOpponents);
      } else {
        toast.error("Image size should not exceed 200kb");
      }
    }
  };

  return <Opponents.Multiple handleUploadImage={handleUploadImage} />;
};

Opponents.Multiple = MultipleOpponents;

export default Opponents;
