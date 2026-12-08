import { StylesConfig } from "react-select";
import { brightGray } from "styles/colors";

const customStyles: StylesConfig = {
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
  control: (provided) => ({
    ...provided,
    backgroundColor: brightGray,
    height: "2.5rem",
    width: "calc(100% - 2rem)",
    margin: "0 auto 1rem",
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
    height: "calc(100% - 3.5rem)",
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
  valueContainer: (provided) => ({
    ...provided,
    padding: 0,
    height: "100%",
  }),
  placeholder: () => ({
    display: "none",
  }),
  container: (provided) => ({
    ...provided,
    height: "100%",
  }),
};

export default customStyles;
