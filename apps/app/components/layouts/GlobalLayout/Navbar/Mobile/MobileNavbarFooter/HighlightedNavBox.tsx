interface HighlightedBoxI {
  children: React.ReactNode;
  isActive: boolean;
}

const HighlightedNavBox = ({ children, isActive }: HighlightedBoxI) => {
  return (
    <div
      className={`relative flex h-full w-full flex-col items-center
                  justify-between pb-3 pt-2 transition [&_svg]:h-8 [&_svg]:w-8`}
    >
      <div
        className={`absolute left-1/2 top-6 -translate-x-1/2 -translate-y-1/2 rounded-md transition-all
                      duration-300 ${ isActive ? "h-10 w-10 border-2 border-coolBlue/30" : "h-8 w-8" }`}
      />
      {children}
    </div>
  );
};

export default HighlightedNavBox;
