import { StylesConfig } from "react-select";
import { coolBlue } from "styles/colors";

const bgSupernova = "rgba(255, 203, 1, 0.1)";
const bgSupernovaSelected = "rgba(255, 203, 1, 0.3)";

const defaultCustomStyle: StylesConfig = {
  option: (provided, state) => ({
    ...provided,
    color: "black",
    fontSize: "0.875rem",
    padding: "1rem",
    transition: "all 0.2s ease-out",
    cursor: "pointer",

    ":hover": {
      backgroundColor: bgSupernova,
    },
    "::selection": {
      backgroundColor: bgSupernova,
    },
    ":active": {
      backgroundColor: bgSupernova,
    },
    backgroundColor: state.isSelected ? bgSupernovaSelected : "",
  }),
  control: (provided) => ({
    ...provided,
    backgroundColor: "transparent",
    height: "3rem",
    border: "none",
    padding: "0 1rem",
    fontSize: "1rem",
    boxShadow: "none",
    cursor: "pointer",

    ":hover": {
      borderColor: coolBlue,
    },
  }),
  singleValue: (provided) => ({
    ...provided,
    fontSize: "1rem",
  }),
  menu: (provided) => ({
    ...provided,
    position: "relative",
    top: "0",
    backgroundColor: "transparent",
    height: "fit-content",
    margin: "0",
  }),
  menuList: (provided) => ({
    ...provided,
    paddingTop: 0,
    height: "fit-content",
    padding: "0",
  }),
  dropdownIndicator: (provided) => ({
    ...provided,
    transition: "all 0.2s ease-out",
  }),
  input: (provided) => ({
    ...provided,
    fontSize: "1rem",
  }),
  group: (provided) => ({
    ...provided,
    padding: "0.625rem 0",
  }),
  groupHeading: (provided) => ({
    ...provided,
    fontSize: "1rem",
    paddingBottom: "0.5rem",
    fontWeight: "bold",
  }),
  noOptionsMessage: (provided) => ({
    ...provided,
    fontSize: "1rem",
    fontWeight: "bold",
  }),
};

export default defaultCustomStyle;
