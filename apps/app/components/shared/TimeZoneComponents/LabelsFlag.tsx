const LabelsFlag = ({ countryCode, countryName }: { countryCode: string; countryName: string; }) => {
  if (countryCode && countryName) {
    return (
      <span
        className={`fi fis rounded-[3px] !w-[1.125rem] !h-[1.125rem]
                    fi-${ countryCode.toLowerCase() }`}
      />
    );
  } else return <></>;
};

export default LabelsFlag;
