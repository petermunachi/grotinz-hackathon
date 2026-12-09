interface PropsI {
  isActive?: boolean;
  setIsActive: React.Dispatch<React.SetStateAction<boolean>> | ((value: boolean) => void);
}

const ToggleButton = ({ isActive, setIsActive }: PropsI) => {

  return (
    <button
      className={`w-12 h-6 flex items-center px-1
                  rounded-full transition-all border-2 border-coolBlue/60
                  ${ isActive ? "bg-coolBlue" : "bg-transparent" }`}
      onClick={() => setIsActive(!isActive)}
    >
      <div
        className={`w-4 h-4 rounded-full transition-all bg-white
         ${ isActive ? "translate-x-6" : "" }`}
      />
    </button>
  );
};

export default ToggleButton;
