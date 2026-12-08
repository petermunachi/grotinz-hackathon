interface LiPropsI {
  title: string;
  number: any;
  className?: string;
}

const Li = ({ title, number, className = "" }: LiPropsI) => {
  return (
    <li className={`px-4 py-2 text-center ${ className }`}>
      <p className="mb-2 font-semibold">{title}</p>
      <p>{number}</p>
    </li>
  );
};

export default Li;
