import { StylesConfig } from "react-select";
import { brightGray, comet, coolBlue } from "styles/colors";

const customStyles: StylesConfig = {
  option: (provided, state) => ({
    ...provided,
    color: "white",
    fontSize: "0.75rem",
    padding: "0.75rem 1.5rem",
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
    backgroundColor: brightGray,
    height: "2.5rem",
    width: "calc(100% - 2rem)",
    margin: "0 auto",
    color: "white",
    fontSize: "0.75rem",
    boxShadow: "none",
    border: `1px solid rgba(255,255,255,0.2) !important`,
    position: "sticky",
    top: "0",
    zIndex: "100",
  }),
  menu: (provided) => ({
    ...provided,
    top: 0,
    backgroundColor: "transparent",
    height: "calc(100% - 3rem)",
    overflow: "auto",
    marginBottom: 0,
    position: "relative",
  }),
  menuList: (provided) => ({
    ...provided,
    padding: 0,
    height: "100%",
    maxHeight: "100%",
    overflow: "overlay",
  }),
  groupHeading: (provided) => ({
    ...provided,
    color: coolBlue,
    fontSize: "1.5rem",
    padding: "0 1rem 0.4rem",
    fontWeight: "bold",
  }),
  noOptionsMessage: (provided) => ({
    ...provided,
    fontSize: "1.5rem",
    fontWeight: "bold",
  }),
  valueContainer: (provided) => ({
    ...provided,
    padding: 0,
    height: "100%",
  }),
  input: (provided) => ({
    ...provided,
    height: "100%",
    width: "100%",
    border: "none",
    margin: 0,
    position: "relative",
    display: "block",
    padding: 0,
    color: "white",
  }),
  singleValue: (provided) => ({
    ...provided,
    color: "white",
    fontSize: "0.75rem",
  }),
  placeholder: () => ({
    display: "none",
  }),
  container: (provided) => ({
    ...provided,
    height: "100%",
    maxHeight: "100%",
  }),
};

export default customStyles;
