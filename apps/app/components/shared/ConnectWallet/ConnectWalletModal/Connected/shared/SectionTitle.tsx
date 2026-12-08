interface SectionTitlePropsI {
  children: React.ReactNode;
  className?: string;
}

const SectionTitle = ({ children, className }: SectionTitlePropsI) => {
  return <h6 className={`pb-4 text-center text-sm font-semibold text-doveGray ${className}`}>{children}</h6>;
};

export default SectionTitle;
