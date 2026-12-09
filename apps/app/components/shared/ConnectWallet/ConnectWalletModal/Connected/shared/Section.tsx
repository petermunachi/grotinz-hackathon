interface SectionPropsI {
  children: React.ReactNode;
  className?: string;
}

const Section = ({ children, className }: SectionPropsI) => {
  return <div className={`mb-8 mt-4 ${className}`}>{children}</div>;
};

export default Section;
