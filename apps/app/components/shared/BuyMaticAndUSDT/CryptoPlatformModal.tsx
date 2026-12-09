import GeneralModal from "../Modals/GeneralModal";

import CryptoPlatformModalContent from "./CryptoPlatformModalContent";
import { CryptoPlatformI } from "./cryptoPlatforms";

interface PropsI {
  chosenCryptoPlatform: CryptoPlatformI | null;
  setChosenCryptoPlatform: React.Dispatch<React.SetStateAction<CryptoPlatformI | null>>;
}

const CryptoPlatformModal = ({ chosenCryptoPlatform, setChosenCryptoPlatform }: PropsI) => {
  const handleCloseModal = async (): Promise<void> => {
    setChosenCryptoPlatform(null);
  };

  return (
    <GeneralModal
      handleClose={handleCloseModal}
      isOpen={Boolean(chosenCryptoPlatform)}
      header={chosenCryptoPlatform?.modalTitle}
      className="md:w-[25rem]"
      bodyClassName="space-y-6 text-center"
    >
      <CryptoPlatformModalContent chosenPlatform={chosenCryptoPlatform} />
    </GeneralModal>
  );
};

export default CryptoPlatformModal;
