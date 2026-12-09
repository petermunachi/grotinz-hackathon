interface FooterTextI {
  children: React.ReactNode;
}

const MobileNavItemText = ({ children }: FooterTextI) => {
  return (
    <div className="relative mt-2 w-full">
      <p
        className="absolute bottom-0 left-1/2 w-fit max-w-full -translate-x-1/2 overflow-hidden
                   text-ellipsis px-1 text-xs !font-medium !capitalize text-deepGray"
      >
        {children}
      </p>
    </div>
  );
};

export default MobileNavItemText;
