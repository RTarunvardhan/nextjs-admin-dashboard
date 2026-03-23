
// import { withStyles, makeStyles } from "@mui/styles";
import { TableCell } from "@mui/material";
import { styled } from "@mui/material/styles";

export const useStyles = styled({
    maindiv: {
        position: "relative", margin: "40px 0px 0px 10px",
        "& table": {
            "& tr": {
                "& td:nth-child(26)": { display: "none", },
                "& td:nth-child(27)": { display: "none", },
                "& td:nth-child(28)": { display: "none", },
            },
        },
    },
    tableRow: {
        cursor: "pointer",
        "&:hover": {
            backgroundColor: "red",
        },
    },
    float_child: { display: "inline-block", marginBottom: "0.1rem", marginLeft: "0.5rem" },
    //TitleHead: { position: "sticky", top: -1, zIndex: 1, width: "100%", }, //CHANGES FOR CE-2448
    SearchHead: {
        position: "sticky",
        top: "26px", zIndex: 1,
        background: '#fff',
    },
    CountRow: {
        position: "sticky", top: '135px',
        bottom: "1px", //zIndex: 1,
        background: '#a51e1eff',
    },
    resetfilter: {
        padding: "6px 6px !important",
        // top: "0px",
    },
    TableCell: {
        color: "#fff",
        padding: "6px 6px !important",
        lineHeight: "1.2rem !important",
    },
    header_child: {
        display: "inline-block",
        // border: "1px solid red",
        padding: "0rem 0.2rem",
        verticalAlign: "middle",
    },
});
export const styleSelectCell = {
    control: base => ({ ...base, fontSize: "12px", minHeight: "20px", textAlign: "center", borderRadius: "3px", }),
    dropdownIndicator: (base) => ({ ...base, padding: 0, }),
    clearIndicator: (base) => ({ ...base, paddingTop: 0, paddingBottom: 0, }),
    valueContainer: (provided) => ({ ...provided, height: '20px', paddingTop: '0', paddingBottom: '0', }),
    singleValue: (provided) => ({ ...provided, }),
    input: (provided) => ({ ...provided, width: "100%", justifyContent: "left" }),
    option: provided => ({ ...provided, fontSize: "12px", }),
    menu: base => ({ ...base, borderRadius: 0, marginTop: 0, textAlign: "center", }),
    menuList: base => ({ ...base, padding: 0, textAlign: "center", })
};
export const styleSelectFltr = {
    control: base => ({
        ...base, fontSize: "12px", minHeight: "20px", textAlign: "center", borderRadius: "0px", border: 0,
        borderBottom: "1px solid gray", boxShadow: "none", '&:hover': { borderBottom: "1px solid gray", }
    }),
    dropdownIndicator: (base) => ({ ...base, padding: 0, }),
    clearIndicator: (base) => ({ ...base, paddingTop: 0, paddingBottom: 0, }),
    valueContainer: (provided) => ({ ...provided, height: '20px', padding: "0", alignItems: "center", }),
    singleValue: (provided) => ({ ...provided, lineHeight: "20px", }),
    input: (provided) => ({ ...provided, width: "120px", justifyContent: "left", margin: "0", padding: "0", lineHeight: "20px", }),
    option: provided => ({ ...provided, fontSize: "12px", }),
    menu: base => ({ ...base, borderRadius: 0, marginTop: 0, textAlign: "center", }),
    menuList: base => ({ ...base, padding: 0, textAlign: "center", }),
    placeholder: (provided) => ({
        ...provided,
        fontSize: "12px", lineHeight: "20px", position: "absolute", top: "50%", transform: "translateY(-50%)",
        color: "gray", // Optional: Change placeholder color
    }),
};


export const styleSelectDPD = { // CHANGES FOR CE-2410
    control: (base) => ({
        ...base,
        width: "200px",
        fontSize: "12px",
        minHeight: "30px",
        marginBottom: "0px",
        border: "1px solid rgb(170, 170, 170)",
        paddingBottom: "0px",
        boxShadow: "rgba(0, 0, 0, 0.19) 0px 1px 2px, rgba(0, 0, 0, 0.23) 0px 2px 2px",
    }),
    clearIndicator: (base) => ({ ...base, padding: 0, color: "rgb(90,90,90)" }),
    dropdownIndicator: (base) => ({ ...base, padding: 1 }),
    input: (provided) => ({ ...provided, }),
    option: (provided) => ({
        ...provided, fontSize: "11px", textAlign: "left"
        , whiteSpace: "pre-wrap",  // Preserves spaces and wraps words properly
        wordBreak: "break-word", // Ensures words stay intact and wrap naturally
        overflowWrap: "break-word", // Ensures wrapping in most cases}),
        width: "200px",
    }),
    menu: (base) => ({ ...base, borderRadius: 0, marginTop: 0, zIndex: 9999 }),
    menuList: (base) => ({ ...base, padding: 0 }),
    singleValue: (provided) => ({ ...provided }),
    valueContainer: (provided) => ({
        ...provided,
        minHeight: "30px",
        height: "30px",
        paddingTop: "0px",
        paddingBottom: "0px",
    }),
};

export const WhiteCell = styled(TableCell)(({ theme }) => ({
    backgroundColor: "white",
    borderRight: "none",
    borderColor: "white",
  
    "&:not(:last-child)": {
      borderRight: "none",
    },
  }));