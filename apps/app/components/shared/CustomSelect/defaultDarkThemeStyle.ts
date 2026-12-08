import { StylesConfig } from "react-select";
import { comet, coolBlue } from "styles/colors";

const defaultCustomStyle: StylesConfig = {
  option: (provided, state) => ({
    ...provided,
    color: "white",
    fontSize: "0.875rem",
    padding: "1rem",
    transition: "all 0.2s ease-out",
    cursor: "pointer",

    ":hover": {
      backgroundColor: comet,
    },
    "::selection": {
      backgroundColor: comet,
    },
    ":active": {
      backgroundColor: comet,
    },
    backgroundColor: state.isSelected ? comet : "",
  }),
  control: (provided) => ({
    ...provided,
    backgroundColor: "transparent",
    height: "3rem",
    border: "none",
    padding: "0 1rem",
    color: "white",
    fontSize: "1rem",
    boxShadow: "none",
    cursor: "pointer",

    ":hover": {
      borderColor: coolBlue,
    },
  }),
  singleValue: (provided) => ({
    ...provided,
    color: "white",
    fontSize: "1rem",
  }),
  menu: (provided) => ({
    ...provided,
    position: "relative",
    backgroundColor: "transparent",
    top: "0",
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
    color: "white",
    fontSize: "1rem",
  }),
  group: (provided) => ({
    ...provided,
    padding: "0.625rem 0",
  }),
  groupHeading: (provided) => ({
    ...provided,
    color: coolBlue,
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
