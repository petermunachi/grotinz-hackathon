import GeneralModal from "../Modals/GeneralModal";

interface PropsI {
  children: React.ReactNode;
  isDropDownOpen: boolean;
  handleCloseModal: () => void;
  modalFooter?: string | React.ReactNode;
  header?: string | React.ReactNode;
  className?: string;
}

const SelectModal = ({
  children,
  isDropDownOpen,
  handleCloseModal,
  modalFooter,
  header = "",
  className = "",
}: PropsI) => {
  return (
    <GeneralModal
      isOpen={isDropDownOpen}
      handleClose={handleCloseModal}
      header={header}
      className={className}
      zIndex="z-1002"
      isDark
    >
      <>
        {children}
        {modalFooter ? (
          <footer className="border-t border-solid border-brightGray pt-4 text-sm text-deepGray">{modalFooter}</footer>
        ) : (
          ""
        )}
      </>
    </GeneralModal>
  );
};

export default SelectModal;
