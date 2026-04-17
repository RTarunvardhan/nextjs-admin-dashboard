/*
   Created by : Tarun Vardhan Reesu
   Description: 
   This reusable Custom Table component is designed to avoid hardcoding table logic on individual screens. 
   It can be used across multiple screens by passing appropriate parameters, ensuring better maintainability 
   and improved performance. 

   The component supports a wide range of features including:
   - Data filtering, sorting, and selection (single row & select all)
   - Row-level editing with text fields, date pickers, and dropdowns
   - Inline filtering with a "copy down" option to quickly apply a value to a specific column for all rows 
     in the current page
   - Integration with screen-specific functions such as handleCopy, handleView, handleEditRow, and 
     handlePartialView, which are passed as parameters
   - Configurable table dimensions, pagination, and column visibility
   - Support for dropdown-based filters, date filters, and custom highlighting
   - Navigation and event handling that adapts to the screen's requirements

   This approach ensures that all table-related functionalities are centralized, consistent, 
   and optimized for performance while allowing flexibility through props.
*/

// Core React Imports
import React, { useEffect, useState, memo, useCallback, useMemo } from "react";

// Material-UI Components & Utilities
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  InputLabel,
  Paper,
  Table,
  TableBody,
  TableContainer,
  Typography,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  TextField,
  IconButton,
  TableCell,
  Popover,
  MenuItem
} from "@mui/material";
import { visuallyHidden } from "@mui/utils";

// Material-UI Icons
import {
  DoneAll as DoneAllIcon,
  Cancel as CancelIcon,
  Search as SearchIcon,
  ViewColumn as ViewColumnIcon,
  Animation as AnimationIcon,
  CopyAll as CopyAllIcon,
  CalendarToday as CalendarTodayIcon,
  Download as DownloadIcon,
  Lock as LockIcon,
  Info as InfoIcon,
  RestartAlt as RestartAltIcon,
  ManageSearch as ManageSearchIcon,
  Close as CloseIcon,
  Check as CheckIcon
} from "@mui/icons-material";

// Third-Party Libraries
import DatePicker from "react-datepicker"; // Date Picker
import "react-datepicker/dist/react-datepicker.css";
import { BsFillEraserFill } from "react-icons/bs"; // React Icons
import Select from "react-select"; // Select Component
// import { motion } from "framer-motion";
import FilterListIcon from "@mui/icons-material/FilterList";
// import { IconButton, Popover, TextField, MenuItem } from "@mui/material";

// Custom Utilities, Styled Components, and Styles
import { generateExcel } from "./excelReport";
import { getComparator, stableSort, handleRequestSort } from "./sorting";
import { useColumnResize } from "./UseColumnResize";
import {
  StyledTableCell,
  StyledTableCellBody,
  TableInlineFltr,
  PaperComponent,
} from "./styledComponents";
import {
  useStyles,
  styleSelectCell,
  styleSelectFltr,
  WhiteCell,
} from "./customStyle";

import PageLoader from "../LoadingScreens/FullScreenLoader";


/* Modified default values for predefined parameters */
export default function CustomTable({
  // Basic props
  pageName = "", // Name of the page
  tableName = "", // The name which shown above the table
  reportFlag = false,
  freeze = false, // Disables all the editable fields
  headColumns = [], // Holds the header column definitions of the table grid
  hideHeaderColumns = [], // Holds the list of columns to hide from the UI

  // Stores the complete dataset displayed in the table
  tableData = [], // *Required* //
  setTableData = () => { }, // *Required* //

  // Stores the dataset for the current page (based on rowsPerPage)
  currentPageVisibleRows = [], // *Required* //
  setCurrentPageVisibleRows = () => { }, // *Required* //

  // Stores inline filter values as key-value pairs from user input
  inputInlineFilterValue = {}, // *Required* //
  setInputInlineFilterValue = () => { }, // *Required* //

  // Tracks the currently active page number
  page = 0, // *Required* //
  setPage = () => { }, // *Required* //

  // Table configuration
  rowsPerPage = 30,
  defaultEmptyRows = 15,
  smallScreenSizeHeight = 400, // Setting the table height according to screen size (Small)
  largeScreenSizeHeight = 720, // Setting the table height according to screen size (Large)
  cWidth = "calc(95vw - 6px)",
  sWidth = "calc(93vw - 6px)",
  spWidth = "calc(92vw - 0px)",
  descField = [], // Description columns in Header for info icon
  aggregateColumns = [], // Shows the sum of columns values at bottom

  // Selection and row-level controls
  selected = [{}],
  setSelected = () => { },
  allPageSelected = [],
  setAllPageSelected = () => { },
  selectedRow = null, // Used to highlight the row
  setSelectedRow = () => { },
  isChanged = [],
  setIsChanged = () => { },

  // Editable & filterable column handling
  defaultEdit = [], // Ensure all specified columns are editable by default, even if they are not selected
  editType = [], // Holds the Value type of Editable Columns.
  editableCols = [], // Ensure all specified columns are editable,if they are selected
  dropDownCol = [],
  dropDownVal = [],
  dropDownColFltr = [],
  dropDownValFltr = [],
  dateFltr = {},
  toggleColumns = [],

  // UI flags
  inline_Filter_Indicator = true, // This flag is used for Inline Filter by default it filter is added to table
  copy_Inline_Edit_Indicator = false, // Flag for copy-down in editable inline filter columns
  RmvChkBox = false, //????
  Enable_Checkbox_Tag_Indicator = true, // Checkbox tag to show in screen, true: show, false: hide
  Enable_Table_Pagination_Indicator = true, // Default behavior is to display the fields. Remove the bottom table pagination and related UI elements such as row count and rows-per-page selector
  Enable_InputSearch_Indicator = false,
  Enable_CSVDownload_Indicator = true,
  Enable_ManageColumns_Indicator = true,
  partialVFlag = false,
  pvCheck = false,
  Enable_Rows_count_Indicator = false, // Pagination row count

  // Highlighting & interaction
  highlightRows = [],
  setHighlightRows = () => { },
  handleToggle = () => { },
  handleCopy = () => { },
  handleView = () => { },
  handleEditRow = () => { },
  handleRowClick = () => { },
  handlePartialView = () => { },
  swtichDPD = [],
  tabTotal = [],
  buttonProps, // Buttons in table managecolumns header side
}) {
  // Custom Styles
  const customStyle = useStyles();
  // Table Sorting & Pagination
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("");
  const [filteredData, setFilteredData] = useState(tableData); // Store the filtered tableData based on search
  const [currentPageRows, setcurrentPageRows] = useState(
    currentPageVisibleRows
  );
  const [selectedCell, setSelectedCell] = useState(null);
  const [selectedRows, setSelectedRows] = useState({});
  const [LockCheck, setLockCheck] = useState(false);
  // Input & Header States
  const [ManageHeaderCheck, setManageHeaderCheck] = useState(true);
  const headColFormat = headColumns
    .filter((col) => !hideHeaderColumns.includes(col.id))
    .map((col) => col.id);
  const [ManageHeaderData, setManageHeaderData] = useState([]);
  const [colsRender, setColsRender] = useState([]); // After render
  // Dialogs and Popups
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogData, setDialogData] = useState("");
  const [openDialogManage, setOpenDialogManage] = useState(false);

  // Download CSV Status
  const [dwnldStatus, setDwnldStatus] = useState(true);

  // Screen & Hover States
  const [isScreenBigger, setIsScreenBigger] = useState(false);

  const [isSHovered, setIsHovered] = useState(false);
  const [isSHovered1, setIsHovered1] = useState(false);
  const handleSEnter1 = () => setIsHovered1(true);
  const handleSLeave1 = () => setIsHovered1(false);

  const [filterValueInline, setFilterValueInline] = useState({});

  const [screenLoading, setScreenLoading] = useState(true);

  const [filters, setFilters] = useState({});
  const [anchorEl, setAnchorEl] = useState(null);
  const [activeColumn, setActiveColumn] = useState(null);

  // ── Column resize hook ──────────────────────────────────────────────────
  // columnWidths   – live widths map   { [colId]: number }
  // startResize    – mousedown handler for drag handles
  // resetColumnWidth – double-click handler for per-column reset
  // expandAll      – set all columns to MAX width
  // collapseAll    – reset all columns to auto-calculated defaults
  const {
    columnWidths,       // { [colId]: px }  – initial widths for th/col style
    colGroupRef,        // attach to <colgroup ref={colGroupRef}>
    thRefs,             // attach to each <th ref={thRefs[col.id]}>
    startResize,        // onMouseDown of drag handle
    resetColumnWidth,   // onDoubleClick of drag handle
    resetAllWidths,     // reset all to defaults
    expandAll,          // expand all to 5× default
    collapseAll,        // same as resetAllWidths
  } = useColumnResize(headColumns, ManageHeaderData, Enable_Checkbox_Tag_Indicator);

  // Inject column-resize CSS once (glass-themed drag handle)

  // Insert once using useEffect at the top of your component:
  useEffect(() => {
    const css = `
      .col-rz-handle {
        position: absolute;
        top: 0; right: 0;
        width: 6px; height: 100%;
        cursor: col-resize;
        z-index: 10;
        opacity: 0;
        background: linear-gradient(
          to bottom,
          transparent 0%,
          rgba(99,102,241,0.75) 30%,
          rgba(139,92,246,0.75) 70%,
          transparent 100%
        );
        border-radius: 3px;
        transition: opacity 0.12s ease, background 0.12s ease;
      }
      th:hover .col-rz-handle {
        opacity: 1;
      }
      .col-rz-handle:hover {
        opacity: 1;
        width: 4px;
        background: #6366f1;
        box-shadow: 0 0 6px rgba(99,102,241,0.7);
      }
    `;
    const el = document.createElement("style");
    el.setAttribute("data-col-resize", "1");
    el.textContent = css;
    document.head.appendChild(el);
    return () => { try { document.head.removeChild(el); } catch (_) { } };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsScreenBigger(window.innerWidth >= 1500);
    };

    handleResize(); // initial check
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleResize = () => {
    const screenWidth = window.innerWidth;
    setIsScreenBigger(screenWidth < 1500 ? false : true);
  };
  useEffect(() => {
    setcurrentPageRows(currentPageVisibleRows);
  }, [tableData]);

  // TABLE RESIZE
  useEffect(() => {
    // document.title = 'Sample screen';
    window.addEventListener("resize", handleResize);
    // Clean up the event listener on component unmount
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    if (!screenLoading) return;

    const isReady =
      tableData.length > 0 &&
      headColumns.length > 0 &&
      currentPageRows.length > 0;

    if (isReady) {
      setScreenLoading(false);
    }
  }, [tableData, headColumns, currentPageRows, screenLoading]);


  /*
                     #########################################
                     ########## CHECKBOX SELECTION ###########
                     #########################################
 */
  // Handles single row selection/deselection based on its page number in the original dataset
  // const handleClick = (event, sr_no) => {
  //   // Find Row Index ffrom entire tableData in table
  //   const rowIndex = tableData.findIndex((row) => row.SR_NO === sr_no);
  //   if (rowIndex === -1) return; // SR_NO not found

  //   // Calculate Page Number // example: 34 / 30 = 1.13 then Math.floor = 1
  //   const pageNumber = Math.floor(rowIndex / rowsPerPage);

  //   // Identifying the selected row is present in selected tableData or not, if it is present, then selecedIndex has value else -1
  //   const selectedIndexValue =
  //     selected.length && // Check the any checkbox selected tableData in array // example: selected = [{ 0:[3, 5, 10, 15], 1:[35, 50]}]
  //       Object.keys(selected[0]).length > 0 && // Check the any checkbox selected tableData in object// example: selected = { 0:[3, 5, 10, 15], 1:[35, 50]}
  //       Object.keys(selected[0]).includes(String(pageNumber)) // Check the any checkbox selected tableData present in page (1)// example: selected = {1:[35, 50]}
  //       ? selected[0][pageNumber].indexOf(sr_no)
  //       : -1;

  //   let newSelectedIndexValue = [];
  //   // New record selection
  //   if (selectedIndexValue === -1) {
  //     // Other pages exist but this page not yet
  //     if (
  //       selected.length &&
  //       Object.keys(selected[0]).length > 0 &&
  //       !Object.keys(selected[0]).includes(String(pageNumber))
  //     ) {
  //       newSelectedIndexValue = [{ ...selected[0], [pageNumber]: [sr_no] }];
  //     }
  //     // Page exists but row not selected
  //     else if (
  //       selected.length &&
  //       Object.keys(selected[0]).length > 0 &&
  //       Object.keys(selected[0]).includes(String(pageNumber))
  //     ) {
  //       newSelectedIndexValue = selected;
  //       newSelectedIndexValue[0][pageNumber].push(sr_no);
  //     }
  //     // Page does NOT exist yet
  //     else if (selected.length === 0 || Object.keys(selected[0]).length === 0) {
  //       const pageselected = { [pageNumber]: [sr_no] };
  //       newSelectedIndexValue.push(pageselected);
  //     }
  //   }
  //   // Deselection of row
  //   else {
  //     // Only one row in that page, removing the page entirely // example: [{ 1: [35] }] then [{}]
  //     if (selected[0][pageNumber].length === 1) {
  //       newSelectedIndexValue = selected.map((obj) => {
  //         if (obj.hasOwnProperty(String(pageNumber))) {
  //           const newObj = { ...obj };
  //           delete newObj[String(pageNumber)];
  //           return newObj;
  //         }
  //         return obj;
  //       });
  //     }
  //     // Multiple rows in page, removing only index value from that page list // example: [{ 1: [35, 37, 40] }] then [{ 1: [35, 37]}]
  //     else if (selected[0][pageNumber].length > 1) {
  //       selected.forEach((obj) => {
  //         if (obj.hasOwnProperty(pageNumber)) {
  //           const index = obj[pageNumber].indexOf(sr_no);
  //           obj[pageNumber].splice(index, 1);
  //         }
  //       });
  //       newSelectedIndexValue = selected;
  //     }
  //   }

  //   const combinedList = Object.values(newSelectedIndexValue[0]).flat(); // example: selected = [{ 0:[3, 5, 10, 15], 1:[35, 50]}] then [3, 5, 10, 15, 35, 50]
  //   setAllPageSelected(combinedList);
  //   setSelected(newSelectedIndexValue);
  //   if (highlightRows.length > 0) setHighlightRows([]); // ?
  //   return;
  // };
  const handleClick = (event, sr_no) => {
    // 1. Clear highlights immediately
    if (highlightRows.length > 0) setHighlightRows([]);

    // 2. Use the current 'page' state instead of searching tableData for index
    // (Assuming 'page' is your current active page variable)
    const pageNumber = page;

    // 3. Create a shallow copy of the selection object
    // Since selected is [ {0: [...]} ], we get the inner object
    const currentSelections = selected[0] ? { ...selected[0] } : {};
    const currentPageSelections = currentSelections[pageNumber] || [];

    let updatedPageSelections;

    if (currentPageSelections.includes(sr_no)) {
      // DESELECT: Filter out the ID
      updatedPageSelections = currentPageSelections.filter((id) => id !== sr_no);
    } else {
      // SELECT: Add the ID
      updatedPageSelections = [...currentPageSelections, sr_no];
    }

    // 4. Update the object
    if (updatedPageSelections.length > 0) {
      currentSelections[pageNumber] = updatedPageSelections;
    } else {
      delete currentSelections[pageNumber];
    }

    // 5. Update states once with clean data
    const finalState = [currentSelections];
    setSelected(finalState);
    console.log("finalState: ", finalState, currentSelections);

    // Flattening is now faster because we aren't mutating mid-process
    setAllPageSelected(Object.values(currentSelections).flat());
  };

  // Handles "Select All" / "Deselect All" for the currently visible page, mapping rows to their original page numbers
  const handleSelectAllClick = (event) => {
    // Clear any highlighted rows if present
    if (highlightRows.length > 0) setHighlightRows([]);

    // Copy current selection
    let newSelectedIndexValue = selected.length ? { ...selected[0] } : {};

    // Check if the current page already has a selection entry
    const pageExists = !!newSelectedIndexValue[page];

    if (!pageExists) {
      // CASE: Page NOT in selection -> Select all rows on current page
      if (!newSelectedIndexValue[page]) {
        newSelectedIndexValue[page] = [];
      }

      currentPageVisibleRows.forEach((row) => {
        if (!newSelectedIndexValue[page].includes(row.SR_NO)) {
          newSelectedIndexValue[page].push(row.SR_NO);
        }
      });
    } else {
      // CASE: Page ALREADY exists -> Delete all selections for this page
      delete newSelectedIndexValue[page];
    }

    // Update State
    setSelected([newSelectedIndexValue]);
    setAllPageSelected(Object.values(newSelectedIndexValue).flat());
  };

  /*
                      #########################################
                      ######### INLINE-FILTER FUNCTIONALITY #########
                      #########################################
  */
  // Removing the tableData from inline filter inputs
  const handleDateErase = (label) => {
    setInputInlineFilterValue((prev) => {
      return {
        ...prev,
        [label]: "",
      };
    });
  };

  // To adjust the width of the table header columns
  const calculateWidth = (text, column) => {
    // headerMap
    const colObj = headColumns.find((c) => c.id === column);
    const colName = colObj.label;
    const baseWidth = 20; // Minimum width in pixels
    const perCharacterWidth = 5;
    const longerString = colName.toUpperCase().includes("_DATE")
      ? Math.max(text.length, colName.length, 16)
      : colName.toUpperCase().includes("DESC")
        ? colName.length
        : Math.max(text.length, colName.length);
    return baseWidth + longerString * perCharacterWidth;
  };

  // Function to get the largest value length for each in that page
  const createKeyLengthObject = (currentPageVisibleRows) => {
    if (
      !Array.isArray(currentPageVisibleRows) ||
      currentPageVisibleRows.length === 0
    )
      return {};

    // Initialize an object to store the key and its longest value
    const result = {};

    // Iterate over the keys of the first object
    Object.keys(currentPageVisibleRows[0]).forEach((key) => {
      let maxLengthValue = "";

      currentPageVisibleRows.forEach((row) => {
        const value =
          row[key] !== undefined && row[key] !== null
            ? row[key].toString()
            : ""; // Convert to string, handle null/undefined

        if (value.length > maxLengthValue.length) {
          maxLengthValue = value; // Keep the longest string
        }
      });

      // Assign the longest string value to the result object
      result[key] = maxLengthValue;
    });

    return result;
  };

  const gridFilter = (e) => {
    const { name, value } = e.target;
    if (name.toLowerCase().includes("date")) {
      if (value === null || value === "") {
        setInputInlineFilterValue((prev) => ({
          ...prev,
          [name]: "",
        }));
      } else {
        const Cdate = new Date(value);
        const year = String(Cdate.getFullYear()).slice(-2); // "25"
        const month = String(Cdate.getMonth() + 1).padStart(2, "0");
        const day = String(Cdate.getDate()).padStart(2, "0");
        const formattedDate = `${month}-${day}-${year}`;
        setInputInlineFilterValue((prev) => ({
          ...prev,
          [name]: formattedDate,
        }));
      }
    } else {
      setInputInlineFilterValue((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  useEffect(() => {
    const hasInput =
      Object.keys(inputInlineFilterValue).length > 0 &&
      Object.values(inputInlineFilterValue).some((value) => {
        if (typeof value === "boolean") return true;
        if (value === 0) return true;
        return (
          value !== null &&
          value !== undefined &&
          value.toString().trim().length > 0
        );
      });

    if (hasInput) {
      const filtered = tableData.filter((row) => {
        return Object.entries(inputInlineFilterValue).every(([key, value]) => {
          if (value === undefined || value === null || value === "")
            return true;

          const rowInputValue = row[key];
          //  Skip special character check for booleans
          if (typeof value === "boolean") {
            return rowInputValue === value;
          }

          //  Handle special character filtering for strings
          if (
            typeof value === "string" &&
            (value.startsWith("&") || value.startsWith("%"))
          ) {
            const cleanValue = value.slice(1);
            if (!cleanValue) return true;
            return (
              String(rowInputValue).toLowerCase() === cleanValue.toLowerCase()
            );
          }

          //  General string match
          if (typeof value === "string") {
            // This uses the Nullish Coalescing Operator (??). example: let a = null; console.log(a ?? "default"); then "default".
            return String(rowInputValue ?? "")
              .toLowerCase()
              .includes(value.toLowerCase());
          }

          // For other types (number, etc.)
          return rowInputValue === value;
        });
      });

      const totalPages = Math.ceil(filtered.length / rowsPerPage);
      const safePage =
        page >= totalPages && totalPages !== 0
          ? totalPages - 1
          : page; /* SET PAGE BASED ON DATA */
      const startIndex = safePage * rowsPerPage;
      const endIndex = startIndex + rowsPerPage;

      const pageData = filtered
        .slice(startIndex, endIndex)
        .filter((row) => row !== undefined);

      if (arraysEqual(pageData, currentPageVisibleRows)) return; // Only exists program if function is true

      setFilteredData(filtered);
      setPage(safePage);
      setCurrentPageVisibleRows(pageData);
    } else {
      const pageData = tableData
        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
        .filter((row) => row !== undefined);
      setFilteredData(tableData);
      const paginatedData = Enable_Table_Pagination_Indicator
        ? pageData
        : tableData;
      if (!arraysEqual(paginatedData, currentPageVisibleRows)) {
        setCurrentPageVisibleRows(paginatedData);
      }
    }
  }, [inputInlineFilterValue, currentPageRows, tableData, page, rowsPerPage]);

  /*
      #################################################
      ##########  MANAGE COLUMNS IN TABLE  ############
      #################################################
*/

  const handleOpenDialogManageHeader = () => {
    setOpenDialogManage(true);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
    const temp = filteredData
      .slice(newPage * rowsPerPage, newPage * rowsPerPage + rowsPerPage)
      .filter((row) => row !== undefined);
    setCurrentPageVisibleRows(temp);
    setcurrentPageRows(temp);
  };

  const handleManageHeaderClick = (e, name) => {
    if (e.target.checked === true) {
      const updatedManageHeaderData = [...ManageHeaderData, name];
      const reOrdered = headColFormat.filter((col) =>
        updatedManageHeaderData.includes(col)
      ); /* Re-arrange in order*/
      setManageHeaderData(reOrdered);
    } else {
      const updatedManageHeaderData = ManageHeaderData.filter(
        (item) => item !== name
      );
      const reOrdered = headColFormat.filter((col) =>
        updatedManageHeaderData.includes(col)
      ); /* Re-arrange in order*/
      setManageHeaderData(reOrdered);
    }
  };
  const handleShowAllManageHeader = () => {
    var temp = [];
    headColumns.filter((key) => key.id !== "SR_NO").map((row) => temp.push(row.id));
    setManageHeaderData(temp);
  };

  const headerManage = () => (
    <Box
      display="inline-block"
      sx={{
        backgroundColor: "",
        height: "auto",
        padding: "0rem 0rem",
        width: "100%",
      }}
    >
      <div>
        {headColumns.filter((key) => key.id !== "SR_NO").map((col) => {
          const selectedCount = ManageHeaderData.length;
          const isChecked = ManageHeaderData.includes(col.id);
          return (
            <div key={col.id}>
              <FormControlLabel
                size="small"
                sx={{ padding: "0px", margin: "0px 0px 0px 0px" }}
                control={
                  <Checkbox
                    sx={{
                      margin: "0px 0px 0px 0px",
                      padding: "2px",
                      paddingTop: "0px",
                      color: "#fff", "&.Mui-checked": { color: "#fff" },
                      // 🔥 DISABLED (unchecked)
                      "&.Mui-disabled": {
                        color: "rgba(255,255,255,0.3)",
                      },

                      // 🔥 DISABLED + CHECKED (IMPORTANT)
                      "&.Mui-checked.Mui-disabled": {
                        color: "rgba(99,202,241,0.4)",
                      },
                    }}
                    size="small"
                    color="primary"
                    checked={isChecked}
                    onClick={(event) => handleManageHeaderClick(event, col.id)}
                    disabled={isChecked && selectedCount <= 2}
                    style={{ padding: "0px", textAlign: "center" }}
                  />
                }
                label={
                  <InputLabel
                    sx={{
                      fontWeight: "bold",
                      fontSize: "12px",
                      margin: "0px 0px 0px 0px",
                      padding: "0px 0px 0px 0px",
                      display: "inline",
                      float: "left", color: "#cbd5e1"
                    }}
                  >
                    {col.label}
                  </InputLabel>
                }
              />
            </div>
          );
        })}
      </div>
    </Box>
  );

  // Helper function to compare two arrays of objects
  const arraysEqual = (arr1, arr2) => {
    if (!arr1 || !arr2 || arr1.length !== arr2.length) return false;
    return JSON.stringify(arr1) === JSON.stringify(arr2);
  };

  useEffect(() => {
    if (ManageHeaderCheck && headColumns.length > 0) {
      let temp = headColumns.map((row) => row.id);

      if (hideHeaderColumns.length > 0) {
        temp = temp.filter((id) => !hideHeaderColumns.includes(id));
      }
      setManageHeaderData(temp);
      setColsRender(temp);
      setManageHeaderCheck(false);
    }
  }, [ManageHeaderCheck, headColumns, hideHeaderColumns]);

  useEffect(() => {
    if (!arraysEqual(headColFormat, colsRender)) {
      // Sync table headers when new columns are detected
      const missingCols = headColFormat.filter(
        (col) => !colsRender.includes(col)
      );

      const updatedColumns = headColFormat.filter((col) =>
        [...missingCols, ...ManageHeaderData].includes(col)
      );

      setManageHeaderData(updatedColumns);
      setColsRender(updatedColumns);
    }
  }, [headColFormat, colsRender, ManageHeaderData]);
  // Dependency array to trigger re-run when values change

  /*
                      #########################################
                      ######### SORTING FUNCTIONALITY #########
                      #########################################
   */
  const handleSort = (event, property) => {
    handleRequestSort(event, property, setOrder, setOrderBy, order, orderBy);
  };


  // function TableHeaderFunc(props) {
  //   const { onSelectAllClick, order, orderBy, onRequestSort } = props;
  //   const createSortHandler = (property) => (event) => {
  //     onRequestSort(event, property);
  //   };
  //   const maxColumnsValues = createKeyLengthObject(currentPageVisibleRows);
  //   const currPageChecked = currentPageVisibleRows.filter((row) =>
  //     allPageSelected.includes(Number(row.SR_NO))
  //   ).length;
  //   const isAllSelected =
  //     currentPageVisibleRows.length > 0 &&
  //     currentPageVisibleRows.every((row) =>
  //       allPageSelected.includes(Number(row.SR_NO))
  //     );

  //   return (
  //     <>
  //       <TableHead sx={{ margin: "0", padding: "0" }}>
  //         <TableRow
  //           sx={{
  //             position: "sticky",
  //             top: 0,
  //             zIndex: 5,
  //             background: "linear-gradient(135deg, rgba(30,41,59,0.6), rgba(15,23,42,0.4))",
  //             backdropFilter: "blur(18px)",
  //             WebkitBackdropFilter: "blur(18px)",
  //             borderBottom: "1px solid rgba(255,255,255,0.08)",
  //             boxShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)",
  //           }}
  //         >
  //           {Enable_Checkbox_Tag_Indicator && (
  //             <StyledTableCell
  //               size="small"
  //               style={{ whiteSpace: "nowrap", padding: "0px", margin: "0px", width: "32px", minWidth: "32px" }}
  //             >
  //               <Checkbox
  //                 color="primary"
  //                 size="small"
  //                 disabled={RmvChkBox || currentPageVisibleRows.length === 0}
  //                 indeterminate={currPageChecked > 0 && currPageChecked < currentPageVisibleRows.length}
  //                 checked={isAllSelected}
  //                 onChange={onSelectAllClick}
  //                 sx={{ color: "#94a3b8", padding: "5px", "&.Mui-checked": { color: "#6366f1" } }}
  //               />
  //             </StyledTableCell>
  //           )}

  //           {headColumns.map((column) => {
  //             if (!ManageHeaderData.includes(column.id)) return null;
  //             const colW = columnWidths[column.id] ?? 80;
  //             return (
  //               <StyledTableCell
  //                 key={column.id}
  //                 size="small"
  //                 sortDirection={orderBy === column.id ? order : false}
  //                 // ── v2: attach DOM ref for direct-write during drag ──────────
  //                 ref={(el) => { if (thRefs[column.id]) thRefs[column.id].current = el; }}
  //                 style={{
  //                   width: `${colW}px`,
  //                   minWidth: `${colW}px`,
  //                   maxWidth: `${colW}px`,
  //                   whiteSpace: "nowrap",
  //                   overflow: "hidden",
  //                   textOverflow: "ellipsis",
  //                   padding: "0px 0px 0px 6px",   // right-pad for handle
  //                   position: "relative",           // required for absolute handle
  //                   boxSizing: "border-box",
  //                 }}
  //               >
  //                 <TableSortLabel
  //                   active={orderBy === column.id}
  //                   direction={orderBy === column.id ? order : "asc"}
  //                   onClick={createSortHandler(column)}
  //                   sx={{
  //                     fontSize: "12px", fontWeight: 600,
  //                     maxWidth: "calc(100% - 8px)",
  //                     overflow: "hidden", textOverflow: "ellipsis",
  //                     "&.MuiTableSortLabel-root": { color: "#cbd5f5" },
  //                     "&:hover": { color: "#fff" },
  //                     "&.Mui-active": { color: "#818cf8" },
  //                     "& .MuiTableSortLabel-icon": { color: "#818cf8 !important" },
  //                   }}
  //                 >
  //                   {column.label}
  //                   {orderBy === column ? (
  //                     <Box component="span" sx={visuallyHidden}>
  //                       {order === "desc" ? "sorted descending" : "sorted ascending"}
  //                     </Box>
  //                   ) : null}
  //                 </TableSortLabel>

  //                 {/* ── Drag handle (hover via CSS, never toggled by JS) ─── */}
  //                 <span
  //                   className="col-rz-handle"
  //                   onMouseDown={(e) => startResize(e, column.id)}
  //                   onDoubleClick={(e) => { e.stopPropagation(); resetColumnWidth(column.id); }}
  //                   title="Drag to resize · Double-click to reset"
  //                 />
  //               </StyledTableCell>
  //             );
  //           })}
  //         </TableRow>
  //       </TableHead>
  //     </>
  //   );
  // }

  function TableHeaderFunc(props) {
    const { onSelectAllClick, order, orderBy, onRequestSort } = props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
    const maxColumnsValues = createKeyLengthObject(currentPageVisibleRows);
    const currPageChecked = currentPageVisibleRows.filter((row) =>
      allPageSelected.includes(Number(row.SR_NO))
    ).length;
    const isAllSelected =
      currentPageVisibleRows.length > 0 &&
      currentPageVisibleRows.every((row) =>
        allPageSelected.includes(Number(row.SR_NO))
      );

    return (
      <>
        <TableHead sx={{ margin: "0", padding: "0" }}>
          <TableRow
            sx={{
              position: "sticky",
              top: 0,
              zIndex: 5,
              background: "linear-gradient(135deg, rgba(30,41,59,0.6), rgba(15,23,42,0.4))",
              backdropFilter: "blur(18px)",
              WebkitBackdropFilter: "blur(18px)",
              borderBottom: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)",
            }}
          >
            {Enable_Checkbox_Tag_Indicator && (
              <StyledTableCell
                size="small"
                style={{ whiteSpace: "nowrap", padding: "0px", margin: "0px", width: "32px", minWidth: "32px" }}
              >
                <Checkbox
                  color="primary"
                  size="small"
                  disabled={RmvChkBox || currentPageVisibleRows.length === 0}
                  indeterminate={currPageChecked > 0 && currPageChecked < currentPageVisibleRows.length}
                  checked={isAllSelected}
                  onChange={onSelectAllClick}
                  sx={{ color: "#94a3b8", padding: "5px", "&.Mui-checked": { color: "#6366f1" } }}
                />
              </StyledTableCell>
            )}

            {headColumns.map((column) => {
              if (!ManageHeaderData.includes(column.id)) return null;
              const colW = columnWidths[column.id] ?? 80;
              return (
                <StyledTableCell
                  key={column.id}
                  size="small"
                  sortDirection={orderBy === column.id ? order : false}
                  // ── v2: attach DOM ref for direct-write during drag ──────────
                  ref={(el) => { if (thRefs[column.id]) thRefs[column.id].current = el; }}
                  style={{
                    width: `${colW}px`,
                    minWidth: `${colW}px`,
                    maxWidth: `${colW}px`,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    padding: "0px 0px 0px 6px",   // right-pad for handle
                    position: "relative",           // required for absolute handle
                    boxSizing: "border-box",
                  }}
                >
                  <Box sx={{ display: "inline-flex", alignItems: "center" }}>
                    <TableSortLabel
                      active={orderBy === column.id}
                      direction={orderBy === column.id ? order : "asc"}
                      onClick={createSortHandler(column)}
                      sx={{
                        fontSize: "12px", fontWeight: 600,
                        maxWidth: "calc(100% - 8px)",
                        overflow: "hidden", textOverflow: "ellipsis",
                        "&.MuiTableSortLabel-root": { color: "#cbd5f5" },
                        "&:hover": { color: "#fff" },
                        "&.Mui-active": { color: "#818cf8" },
                        "& .MuiTableSortLabel-icon": { color: "#818cf8 !important" },
                      }}
                    >
                      {column.label}
                      {orderBy === column ? (
                        <Box component="span" sx={visuallyHidden}>
                          {order === "desc" ? "sorted descending" : "sorted ascending"}
                        </Box>
                      ) : null}
                    </TableSortLabel>

                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        const th = e.currentTarget.closest("th");
                        const rect = th.getBoundingClientRect();

                        setAnchorEl({
                          top: rect.bottom + window.scrollY,
                          left: rect.left + window.scrollX,
                          width: rect.width,
                        });

                        setActiveColumn(column.id);
                      }}
                      sx={{
                        ml: 0.5,
                        color: filters[column.id] ? "#6366f1" : "#94a3b8",
                        transition: "all 0.2s ease",
                        ...(filters[column.id] && {
                          background: "rgba(99,102,241,0.15)",
                          boxShadow: "0 0 10px rgba(99,102,241,0.6)",
                        }),
                      }}
                    >
                      <FilterListIcon fontSize="small" sx={{ padding: 0, margin: 0 }} />
                    </IconButton>
                  </Box>

                  {/* ── Drag handle (hover via CSS, never toggled by JS) ─── */}
                  <span
                    className="col-rz-handle"
                    onMouseDown={(e) => startResize(e, column.id)}
                    onDoubleClick={(e) => { e.stopPropagation(); resetColumnWidth(column.id); }}
                    title="Drag to resize · Double-click to reset"
                  />
                </StyledTableCell>
              );
            })}
          </TableRow>
        </TableHead>
      </>
    );
  }

  const operators = [
    "contains",
    "does not contain",
    "equals",
    "does not equal",
    "starts with",
    "ends with",
    "is empty",
    "is not empty",
  ];

  function useDebounce(value, delay = 300) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
      const timer = setTimeout(() => {
        setDebouncedValue(value);
      }, delay);

      return () => clearTimeout(timer);
    }, [value, delay]);

    return debouncedValue;
  }

  // function FilterPanel({ column, filters, setFilters, onClose }) {
  //   const current = filters[column] || { op: "contains", value: "" };

  //   const [localValue, setLocalValue] = useState(current.value || "");

  //   const debouncedValue = useDebounce(localValue, 300);

  //   useEffect(() => {
  //     setFilters((prev) => {
  //       const prevFilter = prev[column] || {};

  //       // ✅ prevent unnecessary updates
  //       if (
  //         prevFilter.value === debouncedValue &&
  //         prevFilter.op === current.op
  //       ) {
  //         return prev;
  //       }

  //       return {
  //         ...prev,
  //         [column]: {
  //           ...prevFilter,
  //           op: current.op,
  //           value: debouncedValue,
  //         },
  //       };
  //     });
  //   }, [debouncedValue, column, current.op]);

  //   const handleOperatorChange = (op) => {
  //     setFilters((prev) => ({
  //       ...prev,
  //       [column]: { ...current, op },
  //     }));
  //   };

  //   const handleClear = () => {
  //     setLocalValue("");
  //     setFilters((prev) => {
  //       const updated = { ...prev };
  //       delete updated[column];
  //       return updated;
  //     });
  //     onClose();
  //   };

  //   return (
  //     <Box sx={{ display: "flex", flexDirection: "column", gap: 0.7 }}>

  //       {/* Operator */}
  //       <TextField
  //         select
  //         size="small"
  //         value={current.op}
  //         onChange={(e) => handleOperatorChange(e.target.value)}
  //         sx={{
  //           "& .MuiOutlinedInput-root": {
  //             fontSize: "12px", // ✅ smaller text
  //             borderRadius: "8px",
  //             background: "rgba(255,255,255,0.6)",
  //           },
  //           "& .MuiSelect-select": {
  //             py: "6px",
  //           },
  //         }}
  //       >
  //         {operators.map((op) => (
  //           <MenuItem key={op} value={op} sx={{ fontSize: "12px" }}>
  //             {op}
  //           </MenuItem>
  //         ))}
  //       </TextField>

  //       {/* Value Input */}
  //       {current.op !== "is empty" && current.op !== "is not empty" && (
  //         <TextField
  //           size="small"
  //           placeholder="Value..."
  //           value={localValue}
  //           onChange={(e) => setLocalValue(e.target.value)}
  //           sx={{
  //             "& .MuiOutlinedInput-root": {
  //               fontSize: "11px",
  //               borderRadius: "8px",
  //               background: "rgba(255,255,255,0.6)",
  //             },
  //             "& input": {
  //               py: "6px",
  //             },
  //           }}
  //         />
  //       )}

  //       {/* Actions */}
  //       <Box
  //         sx={{
  //           display: "flex",
  //           justifyContent: "flex-end",
  //           gap: 0.5,
  //           mt: 0.5,
  //         }}
  //       >
  //         {/* Cancel */}
  //         <IconButton
  //           size="small"
  //           onClick={handleClear}
  //           sx={{
  //             background: "rgba(0,0,0,0.05)",
  //             "&:hover": {
  //               background: "rgba(0,0,0,0.1)",
  //             },
  //           }}
  //         >
  //           <CloseIcon sx={{ fontSize: 16 }} />
  //         </IconButton>

  //         {/* Apply */}
  //         <IconButton
  //           size="small"
  //           onClick={onClose}
  //           sx={{
  //             background:
  //               "linear-gradient(135deg, #6366f1, #4f46e5)",
  //             color: "#fff",
  //             boxShadow: "0 2px 8px rgba(99,102,241,0.4)",
  //             "&:hover": {
  //               background:
  //                 "linear-gradient(135deg, #4f46e5, #4338ca)",
  //             },
  //           }}
  //         >
  //           <CheckIcon sx={{ fontSize: 16 }} />
  //         </IconButton>
  //       </Box>
  //     </Box>
  //   );
  // }

  function FilterPanel({ column, filters, setFilters, onClose }) {
    const [draft, setDraft] = useState(
      filters[column] || { op: "contains", value: "" }
    );

    const handleChange = (key, val) => {
      setDraft((prev) => ({
        ...prev,
        [key]: val,
      }));
    };

    // ✅ Apply ONLY on click
    const handleApply = () => {
      setFilters((prev) => ({
        ...prev,
        [column]: draft,
      }));
      onClose();
    };

    // ❌ Cancel (no changes saved)
    const handleCancel = () => {
      setFilters((prev) => {
        const updated = { ...prev };
        delete updated[column];
        return updated;
      });
      onClose();
    };

    return (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.7 }}>

        {/* Operator */}
        <TextField
          select
          size="small"
          value={draft.op}
          onChange={(e) => handleChange("op", e.target.value)}
          sx={{
            "& .MuiOutlinedInput-root": {
              fontSize: "11px",
              borderRadius: "8px",
              background: "rgba(255,255,255,0.6)",
            },
          }}
        >
          {operators.map((op) => (
            <MenuItem key={op} value={op} sx={{ fontSize: "11px" }}>
              {op}
            </MenuItem>
          ))}
        </TextField>

        {/* Value */}
        {draft.op !== "is empty" && draft.op !== "is not empty" && (
          <TextField
            size="small"
            placeholder="Value..."
            value={draft.value}
            onChange={(e) => handleChange("value", e.target.value)}
            sx={{
              "& .MuiOutlinedInput-root": {
                fontSize: "11px",
                borderRadius: "8px",
                background: "rgba(255,255,255,0.6)",
              },
            }}
          />
        )}

        {/* Actions */}
        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>

          {/* ❌ Cancel */}
          <IconButton size="small" onClick={handleCancel}>
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>

          {/* ✔ Apply */}
          <IconButton
            size="small"
            onClick={handleApply}
            sx={{
              background:
                "linear-gradient(135deg, #6366f1, #4f46e5)",
              color: "#fff",
            }}
          >
            <CheckIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>
      </Box>
    );
  }

  useEffect(() => {
    const hasInput =
      Object.keys(filters).length > 0 &&
      Object.values(filters).some((filter) => {
        if (!filter) return false;

        const { op, value } = filter;

        if (op === "is empty" || op === "is not empty") return true;

        return (
          value !== null &&
          value !== undefined &&
          value.toString().trim() !== ""
        );
      });

    if (hasInput) {
      const filtered = tableData.filter((row) => {
        return Object.entries(filters).every(([key, filter]) => {
          if (!filter) return true;

          const { op, value } = filter;
          const cell = String(row[key] ?? "").toLowerCase();
          const val = String(value ?? "").toLowerCase();

          switch (op) {
            case "contains":
              return cell.includes(val);

            case "does not contain":
              return !cell.includes(val);

            case "equals":
              return cell === val;

            case "does not equal":
              return cell !== val;

            case "starts with":
              return cell.startsWith(val);

            case "ends with":
              return cell.endsWith(val);

            case "is empty":
              return !cell || cell.trim() === "";

            case "is not empty":
              return cell && cell.trim() !== "";

            default:
              return true;
          }
        });
      });

      const totalPages = Math.ceil(filtered.length / rowsPerPage);
      const safePage =
        page >= totalPages && totalPages !== 0
          ? totalPages - 1
          : page;

      const startIndex = safePage * rowsPerPage;
      const endIndex = startIndex + rowsPerPage;

      const pageData = filtered.slice(startIndex, endIndex);

      setFilteredData(filtered);
      setPage(safePage);
      setCurrentPageVisibleRows(pageData);
    } else {
      const pageData = tableData.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
      );

      setFilteredData(tableData);
      setCurrentPageVisibleRows(pageData);
    }
  }, [filters, tableData, page, rowsPerPage]);

  const handleCopyDown = (name) => {
    const selectedCheckboxRows = selected.flatMap((obj) =>
      Object.values(obj).flat()
    ); // Get SR_NO array
    if (
      selectedCheckboxRows.length === 0 ||
      Object.keys(filterValueInline).length === 0
    ) {
      setLockCheck(false);
      return;
    }

    // Update the tableData with selected rows and filter values
    const updatedData = currentPageVisibleRows.map(
      (row) =>
        selectedCheckboxRows.includes(row.SR_NO) // Check if the row's SR_NO is in selectedCheckboxRows
          ? { ...row, ...filterValueInline } // Update the row with keys and values from filterValueInline
          : row // Leave the row unchanged
    );
    handleCopy(name, selectedCheckboxRows, filterValueInline);
    // Update the tableData state
    // setTableData(updatedData);

    // Derive the current page tableData after modification
    const pageData = updatedData
      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
      .filter((row) => row !== undefined); // Filter out any undefined rows

    // Update the current page tableData state
    // setcurrentPageRows(pageData);
    setLockCheck(false);
    setInputInlineFilterValue({});
    setFilterValueInline({});
  };

  const applyFilters = (data) => {
    return data.filter((row) => {
      return Object.entries(filters).every(([col, { op, value }]) => {
        const cell = String(row[col] ?? "").toLowerCase();
        const val = value.toLowerCase();

        switch (op) {
          case "contains":
            return cell.includes(val);
          case "does not contain":
            return !cell.includes(val);
          case "equals":
            return cell === val;
          case "does not equal":
            return cell !== val;
          case "starts with":
            return cell.startsWith(val);
          case "ends with":
            return cell.endsWith(val);
          case "is empty":
            return !cell;
          case "is not empty":
            return !!cell;
          default:
            return true;
        }
      });
    });
  };

  // Dropdown locking inline filter
  const SearchButton = ({ name }) => [
    <IconButton sx={{ padding: "0px 5px 0px 0px", margin: "0px" }}>
      {LockCheck ? (
        <CopyAllIcon
          fontSize="small"
          sx={{ height: "0.8em", width: "0.8em" }}
          onClick={() => handleCopyDown(name)}
        />
      ) : (
        <LockIcon
          fontSize="small"
          sx={{ height: "0.6em", width: "0.6em" }}
          onClick={() => setLockCheck(true)}
        />
      )}
    </IconButton>,
  ];
  const handleFltrChange = (name, value) => {
    if (value) {
      setInputInlineFilterValue((prev) => ({
        ...prev,
        [name]: value?.LABEL,
      }));
    } else {
      setInputInlineFilterValue((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const TableInlineFilterFunc = () => {

    const handleFltrCopyChange = (name, value) => {
      if (
        defaultEdit.includes(name) &&
        value?.LABEL !== "" &&
        (!/^\d+$/.test(value?.LABEL) || Number(value?.LABEL) === 0)
      ) {
        setOpenDialog(true);
        setDialogData("Please provide a valid number.");
        return;
      }
      if (value) {
        setFilterValueInline((prev) => {
          return { ...prev, [name]: value?.LABEL };
        });
      } else {
        setFilterValueInline((prev) => {
          return { ...prev, [name]: "" };
        });
      }
    };

    return (
      <TableRow
        // sx={{
        //   position: "sticky",
        //   top: 0,
        //   zIndex: 10,

        //   // 🔥 WARM WHITE GLASS
        //   background:
        //     "linear-gradient(135deg, rgba(255,255,255,0.7), rgba(255,255,255,0.4))",

        //   backdropFilter: "blur(20px) saturate(160%)",
        //   WebkitBackdropFilter: "blur(20px) saturate(160%)",

        //   borderBottom: "1px solid rgba(0,0,0,0.05)",

        //   // 🔥 3D FLOATING EFFECT
        //   boxShadow: `
        //     0 6px 20px rgba(0,0,0,0.1),
        //     inset 0 1px 0 rgba(255,255,255,0.6)
        //   `,
        // }}
        hover
        sx={{
          transition: "all 0.25s ease",
          background: "rgba(255,255,255,0.4)",

          "&:hover": {
            background:
              "linear-gradient(90deg, rgba(99,102,241,0.08), rgba(139,92,246,0.08))",
            transform: "translateY(-1px)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
          },
        }}
      >
        {Enable_Checkbox_Tag_Indicator && ( // Remove Reset icon
          <TableCell
            sx={{
              padding: "0px",
              // width: "10px",
              margin: "0px 0px 0px 0px",
              borderRight: "1px solid #ccc", transition: "all 0.25s ease",
              background: "rgba(255,255,255,0.4)",

              "&:hover": {
                background:
                  "linear-gradient(90deg, rgba(99,102,241,0.08), rgba(139,92,246,0.08))",
                transform: "translateY(-1px)",
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              },
            }}
            onClick={(event) => {
              event.stopPropagation();
              event.preventDefault();
            }}
          >
            <IconButton
              small="small"
              sx={{ padding: "0px", margin: "0px 0px 0px 4px", }}
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault(); // Prevent accidental focus issues
                setInputInlineFilterValue({});
                const updatedSelected = { ...selected };
              }}
            >
              <RestartAltIcon small="small" sx={{ padding: "0px" }} />
            </IconButton>
          </TableCell>
        )}
        {/* </TableInlineFltr> */}
        {ManageHeaderData.map((column) => {
          const rowCol = headColumns.find((col) => col.id === column);
          const col = rowCol?.id;
          const placeholderName = rowCol?.label;
          // Dates
          const isDateField =
            col?.toLowerCase().includes("_date") ||
            column === "EISD" ||
            column === "Entry Date";
          const maxDate = dateFltr[col] === "MAX" ? new Date() : null;
          const minDate = dateFltr[col] === "MIN" ? new Date() : null;

          const isCopyEditTF =
            copy_Inline_Edit_Indicator && defaultEdit.includes(col);
          // Dropdown
          const isDropdown = dropDownColFltr?.includes(col);
          // Checkbox
          const isCheckbox = toggleColumns.includes(col);
          // Current Value
          const value = inputInlineFilterValue?.[col] ?? "";
          // ----- RENDERERS -----
          const renderDatePicker = () => (
            <DatePicker
              autoComplete="off"
              selected={value ? new Date(inputInlineFilterValue[col]) : null}
              onChange={(date) =>
                gridFilter({ target: { name: col, value: date } })
              }
              onChangeRaw={(event) => event.preventDefault()}
              maxDate={maxDate}
              minDate={minDate}
              placeholderText="MM-DD-YY"
              dateFormat="MM-dd-yy"
              showYearDropdown
              showMonthDropdown
              scrollableMonthYearDropdown
              scrollableYearDropdown
              yearDropdownItemNumber={300}
              className="date-picker"
              popperPlacement="bottom-start" // Position the calendar
              disabled={LockCheck}
              customInput={
                <TextField
                  variant="standard"
                  sx={{
                    width: "100px",
                    "& .MuiInput-underline:before": {
                      borderBottom: "1px solid gray", // Default 1px border
                      transform: "translateY(2px)",
                    },
                    "& .MuiInput-underline:hover:before": {
                      borderBottom: "2px solid gray", // Hover 2px border
                      transform: "translateY(2px)",
                    },
                    "& .MuiInput-underline:after": {
                      borderBottom: 0, // Focused 2px border
                      transform: "translateY(2px)",
                    },
                  }}
                  InputProps={{
                    endAdornment: (
                      <>
                        <CalendarTodayIcon
                          style={{
                            fontSize: "11px",
                            margin: "0px 3px 0px 0px",
                          }}
                        />
                        {value && (
                          <BsFillEraserFill
                            fontSize="medium"
                            onClick={() => handleDateErase(col)}
                          />
                        )}
                      </>
                    ),
                    sx: {
                      "& input::placeholder": { fontSize: "11px" },
                      fontSize: 11,
                      padding: "2px 0px 0px 3px",
                      height: "20px",
                      textAlign: "left",
                    },
                  }}
                />
              }
            />
          );
          const renderCheckbox = () => (
            <Box
              sx={{
                position: "relative",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100%",
                borderBottom: "1px solid gray",
                paddingX: 1, // Optional horizontal padding
              }}
            >
              <Checkbox
                size="small"
                color="primary"
                checked={value === "Y"} // disabled={LockCheck}
                onChange={(e) =>
                  gridFilter({
                    target: { name: col, value: e.target.checked ? "Y" : "N" },
                  })
                }
                sx={{
                  padding: 0,
                  paddingRight: "3px",
                  height: "20px",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              />
              {value && (
                <BsFillEraserFill
                  fontSize="small"
                  style={{
                    position: "absolute",
                    right: 3,
                    top: "50%",
                    transform: "translateY(-50%)",
                    cursor: "pointer",
                  }}
                  onClick={() => handleDateErase(col)}
                />
              )}
            </Box>
          );
          const renderDropdown = () => (
            <div
              style={{ display: "grid", gridTemplateColumns: "1fr auto auto" }}
            >
              <Select
                name={col}
                placeholder={placeholderName}
                maxMenuHeight={150}
                classNamePrefix="mySelect"
                getOptionLabel={(option) =>
                  option.DESC
                    ? `${option.LABEL} - ${option.DESC.length > 10
                      ? option.DESC.substring(0, 10) + "..."
                      : option.DESC
                    }`
                    : `${option.LABEL}`
                }
                getOptionValue={(option) => option.LABEL}
                options={dropDownValFltr} // Dynamically fetch options for the column
                isSearchable={true}
                menuPlacement="bottom"
                onChange={
                  LockCheck
                    ? (val) => handleFltrCopyChange(col, val)
                    : (val) => handleFltrChange(col, val)
                } // Pass column dynamically
                value={dropDownValFltr.filter(
                  (obj) =>
                    obj.LABEL === (LockCheck ? filterValueInline[col] : value)
                )} // Match value dynamically
                isClearable={true}
                closeMenuOnSelect={true}
                hideSelectedOptions={false}
                styles={styleSelectFltr}
                style={{ maxWidth: "20px" }}
              />
              <SearchButton name={col} />
            </div>
          );
          const renderCopyEditTF = () => (
            <TextField
              variant="standard"
              autoComplete="off"
              name={col}
              onChange={
                LockCheck
                  ? (e) => handleFltrCopyChange(col, { LABEL: e.target.value })
                  : (e) => handleFltrChange(col, { LABEL: e.target.value })
              } // Pass column dynamically
              value={
                LockCheck
                  ? Object.keys(filterValueInline).length > 0 &&
                    Object.keys(filterValueInline).includes(col) > 0
                    ? filterValueInline?.[col]
                    : ""
                  : Object.keys(inputInlineFilterValue).length > 0 &&
                    Object.keys(inputInlineFilterValue).includes(col) > 0
                    ? inputInlineFilterValue?.[col]
                    : ""
              }
              placeholder={placeholderName} //disabled={LockCheck}
              InputProps={{
                endAdornment: <SearchButton name={col} />,
                sx: {
                  height: "22px",   // 🔥 FIX HEIGHT
                  fontSize: "11px",
                  padding: "0px",
                },
              }}
              inputProps={{
                sx: {
                  padding: "0px 4px",
                  height: "22px",
                  fontSize: "11px",
                },
              }}
            />
          );
          const renderTextField = () => (
            <TextField
              variant="standard"
              autoComplete="off"
              name={col}
              onChange={gridFilter}
              value={value}
              placeholder={placeholderName}
              disabled={LockCheck}
              size="small" // 🔥 important
              sx={{
                width: "100%",

                // 🔥 REMOVE EXTRA HEIGHT
                "& .MuiInputBase-root": {
                  height: "22px",       // 🔥 main control
                  fontSize: "12px",
                },

                "& input": {
                  padding: "0px 4px",
                  height: "22px",
                  lineHeight: "22px",
                  boxSizing: "border-box",
                },

                // 🔥 REMOVE UNDERLINE SPACE
                "& .MuiInput-underline:before": {
                  borderBottom: "1px solid rgba(0,0,0,0.2)",
                },
                "& .MuiInput-underline:hover:before": {
                  borderBottom: "1px solid rgba(0,0,0,0.4)",
                },
                "& .MuiInput-underline:after": {
                  borderBottom: "1px solid #6366f1",
                },
              }}
            />
          );

          return (
            <TableInlineFltr // key={column}  // Using the column as the unique key directly
              size="small"
              key={column}
              style={{
                whiteSpace: "nowrap",
                padding: "0px",
                margin: "0px",
                paddingLeft: "0px",
              }}
            >
              {isDateField
                ? renderDatePicker()
                : isCheckbox
                  ? renderCheckbox()
                  : isDropdown
                    ? renderDropdown()
                    : isCopyEditTF
                      ? renderCopyEditTF()
                      : renderTextField()}
            </TableInlineFltr>
          );
        })}
      </TableRow>
    );
  };

  // const TableBodyCode = () => {
  //   const editableRowIds =
  //     selected?.length && Object.keys(selected[0])?.length > 0
  //       ? selected.flatMap((obj) => Object.values(obj)).flat()
  //       : [];

  //   // const getRowBackgroundColor = (row, rowIndex) => {
  //   //   const tsfErr = row?.ERROR_MESSAGE?.length > 0 ?? false;
  //   //   const highlight = highlightRows.includes(row.SR_NO);

  //   //   if (tsfErr) return selectedRow === row.SR_NO ? "#FF6666" : "#FF9999";
  //   //   if (selectedRow === row.SR_NO) return "#CDF0FF";
  //   //   if (highlight) return "#FFF2B2";
  //   //   return "rgba(255,255,255,0.5)";
  //   // };

  //   const getRowBackgroundColor = (row, rowIndex) => {
  //     const tsfErr = row?.ERROR_MESSAGE?.length > 0 ?? false;
  //     const highlight = highlightRows.includes(row.SR_NO);

  //     // GLASS CHANGE ✦ – use translucent tints so container glass shows through
  //     if (tsfErr)
  //       return selectedRow === row.SR_NO
  //         ? "rgba(239, 68, 68, 0.35)"   // error + selected  → rose glass
  //         : "rgba(239, 68, 68, 0.18)";  // error only        → faint rose glass
  //     if (selectedRow === row.SR_NO)
  //       return "rgba(99, 102, 241, 0.22)";  // selected row  → indigo glass
  //     if (highlight)
  //       return "rgba(250, 204, 21, 0.18)";  // highlighted   → amber glass
  //     // Default alternating rows – very subtle glass wash
  //     return rowIndex % 2 === 0
  //       ? "rgba(255, 255, 255, 0.5)"
  //       : "rgba(255, 255, 255, 0.4)";
  //   };

  //   const handleRowDPDChange = (name, value, index) => {
  //     if (!value) return;
  //     const updates = {};
  //     updates[name] = value?.CODE || value?.LABEL;

  //     if (name === "LOCATION_TYPE" && pageName === "LOCDIST") {
  //       const invalidRow = currentPageVisibleRows.find(
  //         (row) =>
  //           ((!row.LOCATION_TYPE && !row.LOCATION && !row.NAME) ||
  //             (row.LOCATION_TYPE &&
  //               !row.LOCATION &&
  //               !row.NAME &&
  //               !row.QUANTITY)) &&
  //           row.SR_NO !== index
  //       );

  //       if (invalidRow) {
  //         setOpenDialog(true);
  //         setDialogData(`Please Add Location`);
  //         setSelectedRow(invalidRow.SR_NO);
  //         setSelected([{ 0: [invalidRow.SR_NO] }]);
  //         return;
  //       }
  //       updates["LOC_TYPE"] = value?.CODE;
  //       updates[name] = value?.LABEL;
  //     }

  //     setIsChanged((prev) => [...prev, index]);
  //     // Define the field updates based on the selected dropdown

  //     if (
  //       swtichDPD?.LOCATION &&
  //       currentPageVisibleRows[0] &&
  //       "NAME" in currentPageVisibleRows[0]
  //     ) {
  //       if (name === "LOCATION") {
  //         updates.NAME = value?.DESC;
  //       } else if (name === "LOCATION_TYPE") {
  //         const prevLocType = currentPageVisibleRows.find(
  //           (obj) => obj.SR_NO === index
  //         )?.LOCATION_TYPE;

  //         if (prevLocType !== value?.CODE) {
  //           updates.NAME = "";
  //           updates.LOCATION = "";
  //         }
  //       }
  //     }

  //     // Single row update function reused for all 3 state variables
  //     const updateRows = (rows) =>
  //       rows.map((obj) => (obj.SR_NO === index ? { ...obj, ...updates } : obj));

  //     setTableData(updateRows);
  //     setFilteredData(updateRows);
  //     setcurrentPageRows(updateRows);
  //     setCurrentPageVisibleRows(updateRows);
  //     // handleEditRow(updateRows,index)
  //   };

  //   const handleRowChange = (e, col, index) => {
  //     const value = e.target.textContent;
  //     // Integer: only digits
  //     const intRegex = /^\d+$/;
  //     // Decimal: digits with optional decimal point and fraction (e.g. 12 or 12.34)
  //     const decimalRegex = /^\d+(\.\d+)?$/;

  //     let val = null;
  //     if (
  //       defaultEdit.includes(col) &&
  //       value !== "" &&
  //       (!/^\d+$/.test(value) || Number(value) === 0)
  //     ) {
  //       setOpenDialog(true);
  //       setDialogData("Please provide a valid number.");
  //       return;
  //     }
  //     let finalValue = value;
  //     const modifiedData = tableData.map((row, rowIndex) => {
  //       if (row.SR_NO === index) {
  //         return { ...row, [col]: val || finalValue };
  //       }
  //       return row;
  //     });

  //     const modifiedFilteredData = filteredData.map((row, rowIndex) => {
  //       if (row.SR_NO === index) {
  //         return { ...row, [col]: val || finalValue };
  //       }
  //       return row;
  //     });
  //     const pageData = modifiedData
  //       .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
  //       .filter((row) => row !== undefined);
  //     setCurrentPageVisibleRows(pageData);
  //     setTableData(modifiedData);
  //     setFilteredData(modifiedFilteredData);
  //     if (!isChanged.includes(index)) {
  //       setIsChanged([...isChanged, index]);
  //     }
  //     handleEditRow(pageData, index);
  //   };

  //   const handleCheckboxToggle = (col, index, event) => {
  //     const isChecked = event.target.checked;

  //     const modifiedData = tableData.map((row, rowIndex) => {
  //       if (row.SR_NO === index) {
  //         return { ...row, [col]: isChecked ? "Y" : "N" };
  //       }
  //       return row;
  //     });
  //     const modifiedFilteredData = filteredData.map((row, rowIndex) => {
  //       if (row.SR_NO === index) {
  //         return { ...row, [col]: isChecked ? "Y" : "N" };
  //       }
  //       return row;
  //     });

  //     const pageData = modifiedData
  //       .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
  //       .filter((row) => row !== undefined);

  //     setCurrentPageVisibleRows(pageData);
  //     setTableData(modifiedData);
  //     setFilteredData(modifiedFilteredData);
  //     if (!isChanged.includes(index)) {
  //       setIsChanged([...isChanged, index]);
  //     }
  //     handleEditRow(pageData, index);
  //   };

  //   //Editing the Date Column in grid
  //   const handleRowDate = (e) => {
  //     const { name, value, index } = e.target;

  //     // if (!name.toLowerCase().includes('trn_date')) return;

  //     const updatedValue = value
  //       ? (() => {
  //         const dateObj = new Date(value);
  //         const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  //         const day = String(dateObj.getDate()).padStart(2, "0");
  //         const year = dateObj.getFullYear();
  //         return `${month}-${day}-${year}`;
  //       })()
  //       : "";

  //     const modifiedData = tableData.map((row, rowIndex) =>
  //       row.SR_NO === index ? { ...row, [name]: updatedValue } : row
  //     );
  //     const modifiedFilteredData = filteredData.map((row, rowIndex) =>
  //       row.SR_NO === index ? { ...row, [name]: updatedValue } : row
  //     );
  //     const pageData = modifiedData.slice(
  //       page * rowsPerPage,
  //       page * rowsPerPage + rowsPerPage
  //     );

  //     setCurrentPageVisibleRows(pageData);
  //     setTableData(modifiedData);
  //     setFilteredData(modifiedFilteredData);
  //     // if (!isChanged.includes(index)) { /* SUBMIT BUTTON ENABLE ON VALUE CHANGE */
  //     //     setIsChanged([...isChanged, index]);
  //     // }
  //     handleEditRow(pageData, index);
  //   };

  //   const rowClick = (row) => {
  //     if (pageName === "LOCDIST") {
  //       if (
  //         row.LOCATION_TYPE?.length > 0 &&
  //         selectedRow !== row.SR_NO &&
  //         (!row.LOCATION || row.LOCATION.length === 0)
  //       ) {
  //         setOpenDialog(true);
  //         setDialogData("Please Add Location.");
  //       }
  //     }
  //     handleRowClick(row);
  //     setSelectedRow(row.SR_NO);
  //   };

  //   const sumByKey = (tableData, key) => {
  //     if (!Array.isArray(tableData) || tableData.length === 0) return 0;

  //     return tableData.reduce((total, obj) => {
  //       if (obj.hasOwnProperty(key) && !isNaN(obj[key])) {
  //         return total + Number(obj[key]);
  //       }
  //       return total;
  //     }, 0);
  //   };

  //   // 1. Before the .map(), get the array of IDs for the CURRENT page
  //   const currentSelections = (selected[0] && selected[0][page]) || [];

  //   // 2. Convert to a Set for O(1) lookup speed
  //   const selectionSet = new Set(currentSelections);

  //   return (
  //     <>
  //       {currentPageVisibleRows.length > 0 &&
  //         stableSort(currentPageVisibleRows, getComparator(order, orderBy)).map(
  //           (row, rowIndex) => {
  //             // const isSelected = (sr_no) => {
  //             //   const rowIndex = tableData.findIndex(
  //             //     (row) => row.SR_NO === sr_no
  //             //   );
  //             //   if (rowIndex === -1) return; // SR_NO not found

  //             //   const pageNumber = Math.floor(rowIndex / rowsPerPage);
  //             //   return (
  //             //     selected.length &&
  //             //     Object.keys(selected[0]).length > 0 &&
  //             //     Object.keys(selected[0]).includes(String(pageNumber)) &&
  //             //     selected[0][pageNumber].indexOf(sr_no) !== -1
  //             //   );
  //             // };

  //             //const isSelected = (name) => (selected.length && Object.keys(selected[0]).length > 0 && Object.keys(selected[0]).includes(String(page))) ? selected[0][page].indexOf(name) !== -1 : false;

  //             // const isItemSelected = isSelected(row.SR_NO);
  //             const isItemSelected = selectionSet.has(row.SR_NO);
  //             const labelId = `enhanced-table-checkbox-${rowIndex}`;
  //             const isEditable = editableRowIds.includes(row.SR_NO);

  //             console.log("isItemSelected: ", row.SR_NO, isItemSelected);

  //             return (
  //               <TableRow
  //                 key={row.SR_NO}
  //                 onClick={() => rowClick(row)}
  //                 onDoubleClick={() => handleView && handleView(row)}
  //                 sx={{
  //                   // GLASS CHANGE ✦ – smooth spring-like transition for lift effect
  //                   transition: "all 0.22s cubic-bezier(0.4, 0, 0.2, 1)",
  //                   cursor: "pointer",

  //                   // GLASS CHANGE ✦ – lift row on hover (3-D floating card effect)
  //                   "&:hover": {
  //                     background: "rgba(99, 102, 241, 0.10)",
  //                     transform: "translateY(-1px)",
  //                     boxShadow:
  //                       "0 4px 20px rgba(99, 102, 241, 0.18), inset 0 0 0 1px rgba(99,102,241,0.15)",
  //                   },
  //                 }}
  //                 style={{
  //                   // GLASS CHANGE ✦ – uses the updated getRowBackgroundColor (Change 1)
  //                   backgroundColor: getRowBackgroundColor(row, rowIndex),
  //                 }}
  //               >
  //                 {Enable_Checkbox_Tag_Indicator && (
  //                   <TableCell
  //                     padding="checkbox"
  //                     sx={{
  //                       padding: 0,
  //                       width: "10px",
  //                       borderRight: "1px solid #ccc",
  //                       height: "20px",
  //                     }}
  //                   >
  //                     <Checkbox
  //                       size="small"
  //                       color="primary"
  //                       onClick={(event) => {
  //                         event.stopPropagation();
  //                         handleClick(event, row?.SR_NO);
  //                       }}
  //                       checked={isItemSelected}
  //                       disabled={RmvChkBox || freeze}
  //                       inputProps={{ "aria-labelledby": labelId }}
  //                       sx={{
  //                         padding: 0,
  //                         textAlign: "center",
  //                         display: "flex",
  //                         justifyContent: "center",
  //                         alignItems: "center",
  //                         margin: '0px',
  //                         // color: "#94a3b8", 
  //                         "&.Mui-checked": {
  //                           color: "#6366f1",
  //                         },
  //                         // 🔥 DISABLED (unchecked)
  //                         "&.Mui-disabled": {
  //                           color: "rgba(255,255,255,0.3)",
  //                         },

  //                         // 🔥 DISABLED + CHECKED (IMPORTANT)
  //                         "&.Mui-checked.Mui-disabled": {
  //                           color: "rgba(99,202,241,0.4)",
  //                         },
  //                       }}
  //                     />
  //                   </TableCell>
  //                 )}

  //                 {ManageHeaderData.map((key, index) => {
  //                   if (key === "SR_NO") return null;
  //                   const rowCol = headColumns.find((col) => col.id === key);
  //                   const col = rowCol?.id;
  //                   const cellValue = row[col];
  //                   const keyLower = key.toLowerCase();

  //                   const dynamicDescKeys = ManageHeaderData.filter((key) => {
  //                     const rowCol = headColumns.find((col) => col.id === key);
  //                     const col = rowCol?.id;
  //                     const value = row[col];

  //                     return typeof value === "string" && value.length >= 12;
  //                   });

  //                   const descripArray = [
  //                     "_desc",
  //                     "description",
  //                     "error_message",
  //                     "name",
  //                     ...dynamicDescKeys,
  //                   ];

  //                   const isIconDesc =
  //                     (descripArray.some((sub) => keyLower.includes(sub)) ||
  //                       key in descField) &&
  //                     cellValue?.length > 0;

  //                   const isEditDate =
  //                     editableCols?.includes(col) &&
  //                     isEditable;
  //                   const isEditableCol =
  //                     editableCols?.includes(col) && isEditable && !isEditDate;
  //                   const defEditQL = defaultEdit.includes(col); //tableName.toUpperCase().includes("QUANTITY LIMITS") && defaultEdit.includes(col);
  //                   const isDropdownCol =
  //                     dropDownCol?.includes(col) && isEditable;
  //                   // DROP DOWN SELECTION
  //                   const switchOptionsExist =
  //                     dropDownVal?.SWITCH &&
  //                     Object.prototype.hasOwnProperty.call(
  //                       dropDownVal.SWITCH,
  //                       col
  //                     );
  //                   const options = switchOptionsExist
  //                     ? dropDownVal.SWITCH[col]?.[row[swtichDPD[col]]] || []
  //                     : dropDownVal[col] || [];

  //                   if (options.length > 0) {
  //                     const selectedValue = options.find(
  //                       (obj) =>
  //                         obj.CODE === row[col] ||
  //                         (col === "TRN_TYPE" &&
  //                           obj.LABEL?.toUpperCase() ===
  //                           row?.TRN_NAME?.toUpperCase()) ||
  //                         obj.LABEL === row[col]
  //                     )
  //                   }
  //                   const istoggCols =
  //                     toggleColumns.includes(col) ||
  //                     editableRowIds.includes(row.SR_NO);

  //                   const maxColumnsValues = createKeyLengthObject(
  //                     currentPageVisibleRows
  //                   );
  //                   const EditableCell = memo(
  //                     ({ value, onChange, rowId, col }) => {
  //                       return (
  //                         <TextField
  //                           name={col}
  //                           tableData-row={rowId}
  //                           value={value ?? ""}
  //                           onChange={(e) => onChange(e, col, rowId)}
  //                           autoComplete="off"
  //                           InputProps={{
  //                             style: { fontSize: 12, height: "22px" },
  //                           }}
  //                           inputProps={{
  //                             maxLength: 20,
  //                             style: {
  //                               background: "rgba(255,255,255,0.5)",
  //                               backdropFilter: "blur(6px)",
  //                               border: "1px solid rgba(0,0,0,0.1)",
  //                               padding: "0px 0px 0px 5px",
  //                               height: "22px",
  //                               textAlign: "left",
  //                             },
  //                           }}
  //                           sx={{ width: "100%" }}
  //                         />
  //                       );
  //                     }
  //                   );
  //                   // Check if the column is 'NON_SCALING'
  //                   if (toggleColumns.includes(key)) {
  //                     return (
  //                       <TableCell
  //                         key={index}
  //                         sx={{
  //                           padding: 0,
  //                           textAlign: "center",
  //                           height: "20px",
  //                         }}
  //                       >
  //                         <Checkbox
  //                           size="small"
  //                           color="primary"
  //                           checked={cellValue === "Y"} // If the value is 'true', checkbox will be checked
  //                           disabled={!istoggCols || freeze}
  //                           onClick={(e) =>
  //                             handleCheckboxToggle(col, row.SR_NO, e)
  //                           }
  //                           sx={{
  //                             padding: 0,
  //                             textAlign: "center",
  //                             display: "flex",
  //                             justifyContent: "center",
  //                             alignItems: "center",
  //                           }}
  //                         />
  //                       </TableCell>
  //                     );
  //                   } else if (isEditDate) {
  //                     return (
  //                       <TableCell
  //                         key={index}
  //                         sx={{
  //                           padding: 0,
  //                           textAlign: "left",
  //                           fontSize: "12px",
  //                           verticalAlign: "left",
  //                           height: "20px",
  //                         }}
  //                       // contentEditable
  //                       // onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
  //                       // onInput={(e) => handleRowChange(e, col, row.SR_NO)}
  //                       // suppressContentEditableWarning
  //                       >
  //                         <div
  //                           onMouseDown={(e) => e.stopPropagation()}
  //                           onClick={(e) => e.stopPropagation()}
  //                         >
  //                           <DatePicker
  //                             autoComplete="off"
  //                             selected={
  //                               row[col].length > 0 ? new Date(row[col]) : null
  //                             }
  //                             onChange={(date) =>
  //                               handleRowDate({
  //                                 target: {
  //                                   name: col,
  //                                   value: date,
  //                                   index: row?.SR_NO,
  //                                 },
  //                               })
  //                             }
  //                             onChangeRaw={(event) => event.preventDefault()}
  //                             minDate={new Date()}
  //                             placeholderText="MM-DD-YY"
  //                             dateFormat="MM-dd-yy"
  //                             showYearDropdown
  //                             showMonthDropdown
  //                             scrollableMonthYearDropdown
  //                             scrollableYearDropdown
  //                             yearDropdownItemNumber={300}
  //                             className="date-picker"
  //                             popperPlacement="bottom-start"
  //                             customInput={
  //                               <TextField
  //                                 inputProps={{
  //                                   style: {
  //                                     fontSize: "12px",
  //                                     textAlign: "left",
  //                                     padding: "0px 0px",
  //                                   },
  //                                 }}
  //                                 InputProps={{
  //                                   endAdornment: (
  //                                     <Box
  //                                       sx={{
  //                                         display: "flex",
  //                                         alignItems: "center",
  //                                         gap: "4px",
  //                                         "& .hoverable-icon": {
  //                                           padding: "3px",
  //                                           borderRadius: "4px",
  //                                           cursor: "pointer",
  //                                           transition: "background-color 0.2s",
  //                                           "&:hover": {
  //                                             backgroundColor: "#e0e0e0",
  //                                           },
  //                                         },
  //                                       }}
  //                                     >
  //                                       <span
  //                                         className="hoverable-icon"
  //                                         style={{
  //                                           marginTop: "3px",
  //                                           padding: "0px",
  //                                         }}
  //                                       >
  //                                         <CalendarTodayIcon
  //                                           style={{ fontSize: "10px" }}
  //                                         />
  //                                       </span>

  //                                       {row[col]?.length > 0 && (
  //                                         <span
  //                                           className="hoverable-icon"
  //                                           style={{
  //                                             marginTop: "3px",
  //                                             padding: "0px",
  //                                           }}
  //                                           onClick={() =>
  //                                             handleRowDate({
  //                                               target: {
  //                                                 name: col,
  //                                                 value: "",
  //                                                 index: row?.SR_NO,
  //                                               },
  //                                             })
  //                                           }
  //                                         >
  //                                           <BsFillEraserFill
  //                                             fontSize="medium"
  //                                             style={{ fontSize: "10px" }}
  //                                           />
  //                                         </span>
  //                                       )}
  //                                     </Box>
  //                                   ),
  //                                   sx: {
  //                                     "& input::placeholder": {
  //                                       fontSize: "10px",
  //                                     },
  //                                     fontSize: 12,
  //                                     padding: "5px",
  //                                     height: "20px",
  //                                     textAlign: "left",
  //                                     background: "rgba(255,255,255,0.5)",
  //                                     backdropFilter: "blur(6px)",
  //                                   },
  //                                 }}
  //                                 disabled={freeze}
  //                               />
  //                             }
  //                           />
  //                         </div>
  //                       </TableCell>
  //                     );
  //                   } else if (isEditableCol || defEditQL) {
  //                     return (
  //                       <TableCell
  //                         key={index}
  //                         sx={{
  //                           padding: 0,
  //                           textAlign: "left",
  //                           fontSize: "12px",
  //                           verticalAlign: "left",
  //                           height: "20px",
  //                         }}
  //                       >
  //                         <div
  //                           onMouseDown={(e) => e.stopPropagation()}
  //                           onClick={(e) => e.stopPropagation()}
  //                         >
  //                           <Box
  //                             contentEditable={!freeze}
  //                             suppressContentEditableWarning={true}
  //                             onBlur={(e) => handleRowChange(e, col, row.SR_NO)}
  //                             onKeyDown={(e) => {
  //                               if (e.key === "Enter" || e.key === "Tab") {
  //                                 e.preventDefault(); // stop default Tab/Enter behavior
  //                                 handleRowChange(e, col, row.SR_NO);
  //                               }
  //                             }}
  //                             sx={{
  //                               // backgroundColor: "white",
  //                               padding: "1px 3px",
  //                               height: "21px",
  //                               minHeight: "21px",
  //                               lineHeight: "21px",
  //                               // border: "1px solid lightgray",
  //                               borderRadius: "3px",
  //                               background: "rgba(255,255,255,0.5)",
  //                               backdropFilter: "blur(6px)",
  //                               border: "1px solid rgba(0,0,0,0.1)",
  //                               borderRadius: "6px",
  //                             }}
  //                           >
  //                             {row[col]}
  //                           </Box>
  //                         </div>
  //                       </TableCell>
  //                     );
  //                   } else if (isDropdownCol) {
  //                     return (
  //                       <TableCell
  //                         key={index}
  //                         sx={{
  //                           padding: 0,
  //                           textAlign: "center",
  //                           fontSize: "12px",
  //                           height: "20px",
  //                         }}
  //                       >
  //                         {/* <Select
  //                                                   name={col}
  //                                                   maxMenuHeight={150}
  //                                                   classNamePrefix="mySelect"
  //                                                   getOptionLabel={option => `${option.mode}`}
  //                                                   getOptionValue={option => option.code}
  //                                                   options={dropDownVal[col] || []}
  //                                                   isSearchable
  //                                                   value={(dropDownVal[col] || []).filter(obj => obj.code === cellValue)}
  //                                                   isClearable
  //                                                   closeMenuOnSelect
  //                                                   hideSelectedOptions={false}
  //                                                   styles={styleSelectCell}
  //                                               /> */}
  //                         <div
  //                           onMouseDown={(e) => e.stopPropagation()}
  //                           onClick={(e) => e.stopPropagation()}
  //                         >
  //                           {/* <Select
  //                                                       name={col}
  //                                                       isSearchable={true}
  //                                                       menuPlacement={
  //                                                           row.SR_NO < Math.ceil(row.SR_NO / rowsPerPage) * rowsPerPage - Math.floor((rowsPerPage / 2) - 1)
  //                                                               ? "bottom"
  //                                                               : "top"
  //                                                       }
  //                                                       getOptionLabel={option =>
  //                                                           option.DESC
  //                                                               ? `${option.LABEL} - ${option.DESC.length > 10 ? option.DESC.substring(0, 10) + '...' : option.DESC}`
  //                                                               : `${option.LABEL}`
  //                                                       }
  //                                                       getOptionValue={option => option.LABEL}
  //                                                       options={dropDownVal[col]}
  //                                                       onChange={(val) => handleRowDPDChange(col, val, row.SR_NO)}
  //                                                       value={(dropDownVal[col] || []).find(
  //                                                           obj =>
  //                                                               obj.CODE === row[col] ||
  //                                                               (col === 'TRN_TYPE' && obj.LABEL?.toUpperCase() === row?.TRN_NAME?.toUpperCase())
  //                                                       )}
  //                                                       isClearable={false}
  //                                                       closeMenuOnSelect
  //                                                       styles={styleSelectCell}
  //                                                   /> */}
  //                           <Select
  //                             name={col}
  //                             isSearchable={true}
  //                             menuPlacement={
  //                               row.SR_NO <
  //                                 Math.ceil(row.SR_NO / rowsPerPage) *
  //                                 rowsPerPage -
  //                                 Math.floor(rowsPerPage / 2 - 1)
  //                                 ? "bottom"
  //                                 : "top"
  //                             }
  //                             getOptionLabel={(option) =>
  //                               option.DESC
  //                                 ? `${option.LABEL} - ${option.DESC.length > 10
  //                                   ? option.DESC.substring(0, 10) + "..."
  //                                   : option.DESC
  //                                 }`
  //                                 : `${option.LABEL}`
  //                             }
  //                             getOptionValue={(option) => option.LABEL}
  //                             options={options}
  //                             value={selectedValue}
  //                             onChange={(val) =>
  //                               handleRowDPDChange(col, val, row.SR_NO)
  //                             }
  //                             isClearable={false}
  //                             closeMenuOnSelect
  //                             styles={styleSelectCell}
  //                           />
  //                         </div>
  //                       </TableCell>
  //                     );
  //                   } else if (isIconDesc) {
  //                     return (
  //                       // <StyledTableCellBody
  //                       //   key={index}
  //                       //   align="right"
  //                       //   sx={{
  //                       //     padding: "0px 0px 0px 3px",
  //                       //     textAlign: "left",
  //                       //     fontSize: "12px",
  //                       //     whiteSpace: "nowrap",
  //                       //     overflow: "hidden",
  //                       //     textOverflow: "ellipsis",
  //                       //     maxWidth: "100px",
  //                       //     borderRight: "1px solid #ccc",
  //                       //   }}
  //                       // >
  //                       //   <Box display="flex" justifyContent="space-between">
  //                       //     <InputLabel
  //                       //       sx={{
  //                       //         paddingTop: "3px",
  //                       //         fontSize: "12px",
  //                       //         color: "rgb(10, 10, 10)",
  //                       //         whiteSpace: "nowrap",
  //                       //         overflow: "hidden",
  //                       //         textOverflow: "ellipsis",
  //                       //       }}
  //                       //     >
  //                       //       {cellValue}
  //                       //     </InputLabel>
  //                       //     <Button
  //                       //       sx={{
  //                       //         color: "#6396f1",
  //                       //         padding: 0,
  //                       //         "&:hover": { backgroundColor: "transparent" },
  //                       //       }}
  //                       //       size="small"
  //                       //       onClick={() => {
  //                       //         const descText =
  //                       //           key in descField
  //                       //             ? `${row[col]}-${row[descField[key]]}`
  //                       //             : String(row[key]);
  //                       //         setOpenDialog(true);
  //                       //         setDialogData(descText);
  //                       //       }}
  //                       //       startIcon={<InfoIcon style={{ fontSize: 16, }} />}
  //                       //     />
  //                       //   </Box>
  //                       // </StyledTableCellBody>
  //                       <StyledTableCellBody
  //                         key={index}
  //                         align="left"
  //                         sx={{
  //                           padding: "0px 2px 0px 3px",
  //                           // The cell clips at column width – no hardcoded maxWidth
  //                           overflow: "hidden",
  //                           borderRight: "1px solid rgba(255,255,255,0.07)",
  //                         }}
  //                       >
  //                         {/*
  //          * Layout: flex row, text takes all remaining space (minWidth:0
  //          * is CRITICAL – without it flex children don't shrink below
  //          * their content size and overflow instead of truncating).
  //          * Icon is shrink:0 so it always stays fully visible on the right.
  //          *
  //          * Result: "Tarun Vardh…  [ⓘ]"
  //          */}
  //                         <Box
  //                           display="flex"
  //                           alignItems="center"
  //                           sx={{ width: "100%", gap: "2px" }}
  //                         >
  //                           {/* ── Truncated text ─── */}
  //                           <InputLabel
  //                             sx={{
  //                               flex: "1 1 0",          // grow, shrink, basis:0
  //                               minWidth: 0,            // CRITICAL: allows flex child to shrink
  //                               fontSize: "12px",
  //                               color: "inherit",
  //                               whiteSpace: "nowrap",
  //                               overflow: "hidden",
  //                               textOverflow: "ellipsis",
  //                               paddingTop: "2px",
  //                               lineHeight: "1.4",
  //                               cursor: "default",
  //                             }}
  //                             title={cellValue}         // full value on native tooltip
  //                           >
  //                             {cellValue}
  //                           </InputLabel>

  //                           {/* ── Info icon pinned to right, never truncated ─── */}
  //                           <IconButton
  //                             size="small"
  //                             sx={{
  //                               flex: "0 0 auto",       // never shrink or grow
  //                               padding: "1px",
  //                               color: "#64748b",
  //                               "&:hover": {
  //                                 color: "#6366f1",
  //                                 backgroundColor: "rgba(99,102,241,0.10)",
  //                               },
  //                               borderRadius: "4px",
  //                               transition: "color 0.15s, background 0.15s",
  //                             }}
  //                             onClick={(e) => {
  //                               e.stopPropagation();
  //                               const descText =
  //                                 key in descField
  //                                   ? `${row[col]}-${row[descField[key]]}`
  //                                   : String(row[key]);
  //                               setOpenDialog(true);
  //                               setDialogData(descText);
  //                             }}
  //                           >
  //                             <InfoIcon style={{ fontSize: 14 }} />
  //                           </IconButton>
  //                         </Box>
  //                       </StyledTableCellBody>
  //                     );
  //                   } else if (
  //                     Array.isArray(cellValue) &&
  //                     cellValue.length > 0
  //                   ) {
  //                     return (
  //                       <StyledTableCellBody
  //                         key={index}
  //                         align="left"
  //                         sx={{
  //                           padding: "0px 0px 0px 3px",
  //                           fontSize: "12px",
  //                           whiteSpace: "normal",
  //                           lineHeight: "16px", //verticalAlign: "top",
  //                         }}
  //                       >
  //                         {cellValue.map((val, i) => {
  //                           const cellKey = `${row.SR_NO}-${i}`; // unique identifier
  //                           return (
  //                             <Box
  //                               key={i}
  //                               onClick={() => setSelectedCell(cellKey)} //rgba(82, 151, 248, 1)
  //                               sx={{
  //                                 display: "block",
  //                                 backgroundColor:
  //                                   selectedCell === cellKey
  //                                     ? "rgba(240, 243, 90, 1)"
  //                                     : "transparent", // change color on click
  //                                 borderBottom:
  //                                   i !== cellValue.length - 1
  //                                     ? "1px solid #ccc"
  //                                     : "none",
  //                                 paddingBottom: "2px",
  //                                 width: "100%", //background: rowIndex % 2 === 0 ? "#DCDCDC"  : "#F2F2F2",
  //                                 marginBottom: "2px",
  //                                 justifyItems: "start", //width:  `${calculateWidth(maxColumnsValues[key].toString(), key) + 5}px`

  //                               }}
  //                             >
  //                               {val}
  //                             </Box>
  //                           );
  //                         })}
  //                       </StyledTableCellBody>
  //                     );
  //                   } else {
  //                     return (
  //                       <StyledTableCellBody key={index} align="right">
  //                         {cellValue}
  //                       </StyledTableCellBody>
  //                     );
  //                   }
  //                 })}
  //               </TableRow>
  //             );
  //           }
  //         )}
  //       {/* Empty filler rows */}
  //       {[
  //         // First: empty filler rows
  //         ...(currentPageVisibleRows.length <
  //           (isScreenBigger ? rowsPerPage : defaultEmptyRows)
  //           ? Array.from({
  //             length:
  //               (isScreenBigger ? rowsPerPage : defaultEmptyRows) -
  //               currentPageVisibleRows.length,
  //           }).map((_, i) => (
  //             <TableRow
  //               key={`empty-${i}`}
  //               sx={{
  //                 // GLASS CHANGE ✦ – near-invisible glass placeholder row
  //                 background: "rgba(255, 255, 255, 0.015)",
  //                 borderBottom: "1px solid rgba(255,255,255,0.04)",
  //               }}
  //             >
  //               {Enable_Checkbox_Tag_Indicator && (
  //                 <TableCell
  //                   padding="checkbox"
  //                   sx={{
  //                     padding: 0,
  //                     width: "10px",
  //                     borderRight: "1px solid #ccc",
  //                   }}
  //                 >
  //                   <Checkbox
  //                     size="small"
  //                     color="primary"
  //                     disabled
  //                     sx={{
  //                       padding: 0,
  //                       display: "flex",
  //                       justifyContent: "center",
  //                       color: "#94a3b8",
  //                       "&.Mui-checked": {
  //                         color: "#6366f1",
  //                       },
  //                     }}
  //                   />
  //                 </TableCell>
  //               )}
  //               {ManageHeaderData.map(
  //                 (key) =>
  //                   key !== "SR_NO" && (
  //                     <StyledTableCellBody
  //                       key={key}
  //                       align="right"
  //                       sx={{
  //                         fontFamily: "system-ui",
  //                         textAlign: "left",
  //                         fontSize: "75%",
  //                         padding: "0px 0px 0px 3px",
  //                         height: "20px",
  //                       }}
  //                     />
  //                   )
  //               )}
  //             </TableRow>
  //           ))
  //           : []),

  //         // Second: aggregate row (only if aggregateColumns exist)
  //         ...(aggregateColumns.length > 0
  //           ? [
  //             <TableRow
  //               key="aggregate-row"
  //               style={{
  //                 background: "rgba(255,255,255,0.6)",
  //                 backdropFilter: "blur(10px)",
  //                 fontWeight: 600,
  //                 position: "sticky",
  //                 top: -1,
  //                 zIndex: 2,
  //               }}
  //             >
  //               {Enable_Checkbox_Tag_Indicator && (
  //                 <WhiteCell
  //                   align="right"
  //                   sx={{
  //                     fontFamily: "system-ui",
  //                     textAlign: "left",
  //                     fontSize: "75%",
  //                     padding: 0,
  //                     height: "22px",
  //                   }}
  //                 ></WhiteCell>
  //               )}
  //               {ManageHeaderData.map(
  //                 (key) =>
  //                   key !== "SR_NO" && (
  //                     <>
  //                       <WhiteCell
  //                         key={key}
  //                         align="right"
  //                         sx={{
  //                           fontFamily: "system-ui",
  //                           textAlign: "left",
  //                           fontSize: "75%",
  //                           padding: 0,
  //                           height: "22px",
  //                           paddingLeft: "3px",
  //                           background: aggregateColumns.includes(key)
  //                             ? "#bc8f8f"
  //                             : "",
  //                         }}
  //                       >
  //                         {aggregateColumns.includes(key)
  //                           ? sumByKey(currentPageVisibleRows, key)
  //                           : ""}
  //                       </WhiteCell>
  //                     </>
  //                   )
  //               )}
  //             </TableRow>,
  //           ]
  //           : []),
  //       ]}
  //     </>
  //   );
  // };

  // const TableRowMemo = React.memo(({ row, rowIndex, ...props }) => {
  //   return (
  //     <TableRow
  //       key={row.SR_NO}
  //       onClick={() => rowClick(row)}
  //       onDoubleClick={() => handleView && handleView(row)}
  //       sx={{
  //         // GLASS CHANGE ✦ – smooth spring-like transition for lift effect
  //         transition: "all 0.22s cubic-bezier(0.4, 0, 0.2, 1)",
  //         cursor: "pointer",

  //         // GLASS CHANGE ✦ – lift row on hover (3-D floating card effect)
  //         "&:hover": {
  //           background: "rgba(99, 102, 241, 0.10)",
  //           transform: "translateY(-1px)",
  //           boxShadow:
  //             "0 4px 20px rgba(99, 102, 241, 0.18), inset 0 0 0 1px rgba(99,102,241,0.15)",
  //         },
  //       }}
  //       style={{
  //         // GLASS CHANGE ✦ – uses the updated getRowBackgroundColor (Change 1)
  //         backgroundColor: getRowBackgroundColor(row, rowIndex),
  //       }}
  //     >
  //       {Enable_Checkbox_Tag_Indicator && (
  //         <TableCell
  //           padding="checkbox"
  //           sx={{
  //             padding: 0,
  //             width: "10px",
  //             borderRight: "1px solid #ccc",
  //             height: "20px",
  //           }}
  //         >
  //           <Checkbox
  //             size="small"
  //             color="primary"
  //             onClick={(event) => {
  //               event.stopPropagation();
  //               handleRowSelect(event, row?.SR_NO);
  //             }}
  //             checked={isItemSelected}
  //             disabled={RmvChkBox || freeze}
  //             inputProps={{ "aria-labelledby": labelId }}
  //             sx={{
  //               padding: 0,
  //               textAlign: "center",
  //               display: "flex",
  //               justifyContent: "center",
  //               alignItems: "center",
  //               margin: '0px',
  //               // color: "#94a3b8", 
  //               "&.Mui-checked": {
  //                 color: "#6366f1",
  //               },
  //               // 🔥 DISABLED (unchecked)
  //               "&.Mui-disabled": {
  //                 color: "rgba(255,255,255,0.3)",
  //               },

  //               // 🔥 DISABLED + CHECKED (IMPORTANT)
  //               "&.Mui-checked.Mui-disabled": {
  //                 color: "rgba(99,202,241,0.4)",
  //               },
  //             }}
  //           />
  //         </TableCell>
  //       )}

  //       {ManageHeaderData.map((key, index) => {
  //         if (key === "SR_NO") return null;
  //         const rowCol = headColumns.find((col) => col.id === key);
  //         const col = rowCol?.id;
  //         const cellValue = row[col];
  //         const keyLower = key.toLowerCase();

  //         const dynamicDescKeys = ManageHeaderData.filter((key) => {
  //           const rowCol = headColumns.find((col) => col.id === key);
  //           const col = rowCol?.id;
  //           const value = row[col];

  //           return typeof value === "string" && value.length >= 12;
  //         });

  //         const descripArray = [
  //           "_desc",
  //           "description",
  //           "error_message",
  //           "name",
  //           ...dynamicDescKeys,
  //         ];

  //         const isIconDesc =
  //           (descripArray.some((sub) => keyLower.includes(sub)) ||
  //             key in descField) &&
  //           cellValue?.length > 0;

  //         const isEditDate =
  //           editableCols?.includes(col) &&
  //           isEditable;
  //         const isEditableCol =
  //           editableCols?.includes(col) && isEditable && !isEditDate;
  //         const defEditQL = defaultEdit.includes(col); //tableName.toUpperCase().includes("QUANTITY LIMITS") && defaultEdit.includes(col);
  //         const isDropdownCol =
  //           dropDownCol?.includes(col) && isEditable;
  //         // DROP DOWN SELECTION
  //         const switchOptionsExist =
  //           dropDownVal?.SWITCH &&
  //           Object.prototype.hasOwnProperty.call(
  //             dropDownVal.SWITCH,
  //             col
  //           );
  //         const options = switchOptionsExist
  //           ? dropDownVal.SWITCH[col]?.[row[swtichDPD[col]]] || []
  //           : dropDownVal[col] || [];

  //         if (options.length > 0) {
  //           const selectedValue = options.find(
  //             (obj) =>
  //               obj.CODE === row[col] ||
  //               (col === "TRN_TYPE" &&
  //                 obj.LABEL?.toUpperCase() ===
  //                 row?.TRN_NAME?.toUpperCase()) ||
  //               obj.LABEL === row[col]
  //           )
  //         }
  //         const istoggCols =
  //           toggleColumns.includes(col) ||
  //           editableRowIds.includes(row.SR_NO);

  //         // const maxColumnsValues = createKeyLengthObject(
  //         //   currentPageVisibleRows
  //         // );
  //         // const EditableCell = React.memo(({ value, onChange, rowId, col }) => {
  //         //   return (
  //         //     <TextField
  //         //       name={col}
  //         //       value={value ?? ""}
  //         //       onChange={(e) => onChange(e, col, rowId)}
  //         //       autoComplete="off"
  //         //       InputProps={{ style: { fontSize: 12, height: "22px" } }}
  //         //       inputProps={{
  //         //         maxLength: 20,
  //         //         style: {
  //         //           background: "rgba(255,255,255,0.5)",
  //         //           padding: "0px 0px 0px 5px",
  //         //           height: "22px",
  //         //         },
  //         //       }}
  //         //     />
  //         //   );
  //         // });
  //         // Check if the column is 'NON_SCALING'
  //         if (toggleColumns.includes(key)) {
  //           return (
  //             <TableCell
  //               key={index}
  //               sx={{
  //                 padding: 0,
  //                 textAlign: "center",
  //                 height: "20px",
  //               }}
  //             >
  //               <Checkbox
  //                 size="small"
  //                 color="primary"
  //                 checked={cellValue === "Y"} // If the value is 'true', checkbox will be checked
  //                 disabled={!istoggCols || freeze}
  //                 onClick={(e) =>
  //                   handleCheckboxToggle(col, row.SR_NO, e)
  //                 }
  //                 sx={{
  //                   padding: 0,
  //                   textAlign: "center",
  //                   display: "flex",
  //                   justifyContent: "center",
  //                   alignItems: "center",
  //                 }}
  //               />
  //             </TableCell>
  //           );
  //         } else if (isEditDate) {
  //           return (
  //             <TableCell
  //               key={index}
  //               sx={{
  //                 padding: 0,
  //                 textAlign: "left",
  //                 fontSize: "12px",
  //                 verticalAlign: "left",
  //                 height: "20px",
  //               }}
  //             // contentEditable
  //             // onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
  //             // onInput={(e) => handleRowChange(e, col, row.SR_NO)}
  //             // suppressContentEditableWarning
  //             >
  //               <div
  //                 onMouseDown={(e) => e.stopPropagation()}
  //                 onClick={(e) => e.stopPropagation()}
  //               >
  //                 <DatePicker
  //                   autoComplete="off"
  //                   selected={
  //                     row[col].length > 0 ? new Date(row[col]) : null
  //                   }
  //                   onChange={(date) =>
  //                     handleRowDate({
  //                       target: {
  //                         name: col,
  //                         value: date,
  //                         index: row?.SR_NO,
  //                       },
  //                     })
  //                   }
  //                   onChangeRaw={(event) => event.preventDefault()}
  //                   minDate={new Date()}
  //                   placeholderText="MM-DD-YY"
  //                   dateFormat="MM-dd-yy"
  //                   showYearDropdown
  //                   showMonthDropdown
  //                   scrollableMonthYearDropdown
  //                   scrollableYearDropdown
  //                   yearDropdownItemNumber={300}
  //                   className="date-picker"
  //                   popperPlacement="bottom-start"
  //                   customInput={
  //                     <TextField
  //                       inputProps={{
  //                         style: {
  //                           fontSize: "12px",
  //                           textAlign: "left",
  //                           padding: "0px 0px",
  //                         },
  //                       }}
  //                       InputProps={{
  //                         endAdornment: (
  //                           <Box
  //                             sx={{
  //                               display: "flex",
  //                               alignItems: "center",
  //                               gap: "4px",
  //                               "& .hoverable-icon": {
  //                                 padding: "3px",
  //                                 borderRadius: "4px",
  //                                 cursor: "pointer",
  //                                 transition: "background-color 0.2s",
  //                                 "&:hover": {
  //                                   backgroundColor: "#e0e0e0",
  //                                 },
  //                               },
  //                             }}
  //                           >
  //                             <span
  //                               className="hoverable-icon"
  //                               style={{
  //                                 marginTop: "3px",
  //                                 padding: "0px",
  //                               }}
  //                             >
  //                               <CalendarTodayIcon
  //                                 style={{ fontSize: "10px" }}
  //                               />
  //                             </span>

  //                             {row[col]?.length > 0 && (
  //                               <span
  //                                 className="hoverable-icon"
  //                                 style={{
  //                                   marginTop: "3px",
  //                                   padding: "0px",
  //                                 }}
  //                                 onClick={() =>
  //                                   handleRowDate({
  //                                     target: {
  //                                       name: col,
  //                                       value: "",
  //                                       index: row?.SR_NO,
  //                                     },
  //                                   })
  //                                 }
  //                               >
  //                                 <BsFillEraserFill
  //                                   fontSize="medium"
  //                                   style={{ fontSize: "10px" }}
  //                                 />
  //                               </span>
  //                             )}
  //                           </Box>
  //                         ),
  //                         sx: {
  //                           "& input::placeholder": {
  //                             fontSize: "10px",
  //                           },
  //                           fontSize: 12,
  //                           padding: "5px",
  //                           height: "20px",
  //                           textAlign: "left",
  //                           background: "rgba(255,255,255,0.5)",
  //                           backdropFilter: "blur(6px)",
  //                         },
  //                       }}
  //                       disabled={freeze}
  //                     />
  //                   }
  //                 />
  //               </div>
  //             </TableCell>
  //           );
  //         } else if (isEditableCol || defEditQL) {
  //           return (
  //             <TableCell
  //               key={index}
  //               sx={{
  //                 padding: 0,
  //                 textAlign: "left",
  //                 fontSize: "12px",
  //                 verticalAlign: "left",
  //                 height: "20px",
  //               }}
  //             >
  //               <div
  //                 onMouseDown={(e) => e.stopPropagation()}
  //                 onClick={(e) => e.stopPropagation()}
  //               >
  //                 <Box
  //                   contentEditable={!freeze}
  //                   suppressContentEditableWarning={true}
  //                   onBlur={(e) => handleRowChange(e, col, row.SR_NO)}
  //                   onKeyDown={(e) => {
  //                     if (e.key === "Enter" || e.key === "Tab") {
  //                       e.preventDefault(); // stop default Tab/Enter behavior
  //                       handleRowChange(e, col, row.SR_NO);
  //                     }
  //                   }}
  //                   sx={{
  //                     // backgroundColor: "white",
  //                     padding: "1px 3px",
  //                     height: "21px",
  //                     minHeight: "21px",
  //                     lineHeight: "21px",
  //                     // border: "1px solid lightgray",
  //                     borderRadius: "3px",
  //                     background: "rgba(255,255,255,0.5)",
  //                     backdropFilter: "blur(6px)",
  //                     border: "1px solid rgba(0,0,0,0.1)",
  //                     borderRadius: "6px",
  //                   }}
  //                 >
  //                   {row[col]}
  //                 </Box>
  //               </div>
  //             </TableCell>
  //           );
  //         } else if (isDropdownCol) {
  //           return (
  //             <TableCell
  //               key={index}
  //               sx={{
  //                 padding: 0,
  //                 textAlign: "center",
  //                 fontSize: "12px",
  //                 height: "20px",
  //               }}
  //             >
  //               {/* <Select
  //                                                   name={col}
  //                                                   maxMenuHeight={150}
  //                                                   classNamePrefix="mySelect"
  //                                                   getOptionLabel={option => `${option.mode}`}
  //                                                   getOptionValue={option => option.code}
  //                                                   options={dropDownVal[col] || []}
  //                                                   isSearchable
  //                                                   value={(dropDownVal[col] || []).filter(obj => obj.code === cellValue)}
  //                                                   isClearable
  //                                                   closeMenuOnSelect
  //                                                   hideSelectedOptions={false}
  //                                                   styles={styleSelectCell}
  //                                               /> */}
  //               <div
  //                 onMouseDown={(e) => e.stopPropagation()}
  //                 onClick={(e) => e.stopPropagation()}
  //               >
  //                 {/* <Select
  //                                                       name={col}
  //                                                       isSearchable={true}
  //                                                       menuPlacement={
  //                                                           row.SR_NO < Math.ceil(row.SR_NO / rowsPerPage) * rowsPerPage - Math.floor((rowsPerPage / 2) - 1)
  //                                                               ? "bottom"
  //                                                               : "top"
  //                                                       }
  //                                                       getOptionLabel={option =>
  //                                                           option.DESC
  //                                                               ? `${option.LABEL} - ${option.DESC.length > 10 ? option.DESC.substring(0, 10) + '...' : option.DESC}`
  //                                                               : `${option.LABEL}`
  //                                                       }
  //                                                       getOptionValue={option => option.LABEL}
  //                                                       options={dropDownVal[col]}
  //                                                       onChange={(val) => handleRowDPDChange(col, val, row.SR_NO)}
  //                                                       value={(dropDownVal[col] || []).find(
  //                                                           obj =>
  //                                                               obj.CODE === row[col] ||
  //                                                               (col === 'TRN_TYPE' && obj.LABEL?.toUpperCase() === row?.TRN_NAME?.toUpperCase())
  //                                                       )}
  //                                                       isClearable={false}
  //                                                       closeMenuOnSelect
  //                                                       styles={styleSelectCell}
  //                                                   /> */}
  //                 <Select
  //                   name={col}
  //                   isSearchable={true}
  //                   menuPlacement={
  //                     row.SR_NO <
  //                       Math.ceil(row.SR_NO / rowsPerPage) *
  //                       rowsPerPage -
  //                       Math.floor(rowsPerPage / 2 - 1)
  //                       ? "bottom"
  //                       : "top"
  //                   }
  //                   getOptionLabel={(option) =>
  //                     option.DESC
  //                       ? `${option.LABEL} - ${option.DESC.length > 10
  //                         ? option.DESC.substring(0, 10) + "..."
  //                         : option.DESC
  //                       }`
  //                       : `${option.LABEL}`
  //                   }
  //                   getOptionValue={(option) => option.LABEL}
  //                   options={options}
  //                   value={selectedValue}
  //                   onChange={(val) =>
  //                     handleRowDPDChange(col, val, row.SR_NO)
  //                   }
  //                   isClearable={false}
  //                   closeMenuOnSelect
  //                   styles={styleSelectCell}
  //                 />
  //               </div>
  //             </TableCell>
  //           );
  //         } else if (isIconDesc) {
  //           return (
  //             // <StyledTableCellBody
  //             //   key={index}
  //             //   align="right"
  //             //   sx={{
  //             //     padding: "0px 0px 0px 3px",
  //             //     textAlign: "left",
  //             //     fontSize: "12px",
  //             //     whiteSpace: "nowrap",
  //             //     overflow: "hidden",
  //             //     textOverflow: "ellipsis",
  //             //     maxWidth: "100px",
  //             //     borderRight: "1px solid #ccc",
  //             //   }}
  //             // >
  //             //   <Box display="flex" justifyContent="space-between">
  //             //     <InputLabel
  //             //       sx={{
  //             //         paddingTop: "3px",
  //             //         fontSize: "12px",
  //             //         color: "rgb(10, 10, 10)",
  //             //         whiteSpace: "nowrap",
  //             //         overflow: "hidden",
  //             //         textOverflow: "ellipsis",
  //             //       }}
  //             //     >
  //             //       {cellValue}
  //             //     </InputLabel>
  //             //     <Button
  //             //       sx={{
  //             //         color: "#6396f1",
  //             //         padding: 0,
  //             //         "&:hover": { backgroundColor: "transparent" },
  //             //       }}
  //             //       size="small"
  //             //       onClick={() => {
  //             //         const descText =
  //             //           key in descField
  //             //             ? `${row[col]}-${row[descField[key]]}`
  //             //             : String(row[key]);
  //             //         setOpenDialog(true);
  //             //         setDialogData(descText);
  //             //       }}
  //             //       startIcon={<InfoIcon style={{ fontSize: 16, }} />}
  //             //     />
  //             //   </Box>
  //             // </StyledTableCellBody>
  //             <StyledTableCellBody
  //               key={index}
  //               align="left"
  //               sx={{
  //                 padding: "0px 2px 0px 3px",
  //                 // The cell clips at column width – no hardcoded maxWidth
  //                 overflow: "hidden",
  //                 borderRight: "1px solid rgba(255,255,255,0.07)",
  //               }}
  //             >
  //               {/*
  //          * Layout: flex row, text takes all remaining space (minWidth:0
  //          * is CRITICAL – without it flex children don't shrink below
  //          * their content size and overflow instead of truncating).
  //          * Icon is shrink:0 so it always stays fully visible on the right.
  //          *
  //          * Result: "Tarun Vardh…  [ⓘ]"
  //          */}
  //               <Box
  //                 display="flex"
  //                 alignItems="center"
  //                 sx={{ width: "100%", gap: "2px" }}
  //               >
  //                 {/* ── Truncated text ─── */}
  //                 <InputLabel
  //                   sx={{
  //                     flex: "1 1 0",          // grow, shrink, basis:0
  //                     minWidth: 0,            // CRITICAL: allows flex child to shrink
  //                     fontSize: "12px",
  //                     color: "inherit",
  //                     whiteSpace: "nowrap",
  //                     overflow: "hidden",
  //                     textOverflow: "ellipsis",
  //                     paddingTop: "2px",
  //                     lineHeight: "1.4",
  //                     cursor: "default",
  //                   }}
  //                   title={cellValue}         // full value on native tooltip
  //                 >
  //                   {cellValue}
  //                 </InputLabel>

  //                 {/* ── Info icon pinned to right, never truncated ─── */}
  //                 <IconButton
  //                   size="small"
  //                   sx={{
  //                     flex: "0 0 auto",       // never shrink or grow
  //                     padding: "1px",
  //                     color: "#64748b",
  //                     "&:hover": {
  //                       color: "#6366f1",
  //                       backgroundColor: "rgba(99,102,241,0.10)",
  //                     },
  //                     borderRadius: "4px",
  //                     transition: "color 0.15s, background 0.15s",
  //                   }}
  //                   onClick={(e) => {
  //                     e.stopPropagation();
  //                     const descText =
  //                       key in descField
  //                         ? `${row[col]}-${row[descField[key]]}`
  //                         : String(row[key]);
  //                     setOpenDialog(true);
  //                     setDialogData(descText);
  //                   }}
  //                 >
  //                   <InfoIcon style={{ fontSize: 14 }} />
  //                 </IconButton>
  //               </Box>
  //             </StyledTableCellBody>
  //           );
  //         } else if (
  //           Array.isArray(cellValue) &&
  //           cellValue.length > 0
  //         ) {
  //           return (
  //             <StyledTableCellBody
  //               key={index}
  //               align="left"
  //               sx={{
  //                 padding: "0px 0px 0px 3px",
  //                 fontSize: "12px",
  //                 whiteSpace: "normal",
  //                 lineHeight: "16px", //verticalAlign: "top",
  //               }}
  //             >
  //               {cellValue.map((val, i) => {
  //                 const cellKey = `${row.SR_NO}-${i}`; // unique identifier
  //                 return (
  //                   <Box
  //                     key={i}
  //                     onClick={() => setSelectedCell(cellKey)} //rgba(82, 151, 248, 1)
  //                     sx={{
  //                       display: "block",
  //                       backgroundColor:
  //                         selectedCell === cellKey
  //                           ? "rgba(240, 243, 90, 1)"
  //                           : "transparent", // change color on click
  //                       borderBottom:
  //                         i !== cellValue.length - 1
  //                           ? "1px solid #ccc"
  //                           : "none",
  //                       paddingBottom: "2px",
  //                       width: "100%", //background: rowIndex % 2 === 0 ? "#DCDCDC"  : "#F2F2F2",
  //                       marginBottom: "2px",
  //                       justifyItems: "start", //width:  `${calculateWidth(maxColumnsValues[key].toString(), key) + 5}px`

  //                     }}
  //                   >
  //                     {val}
  //                   </Box>
  //                 );
  //               })}
  //             </StyledTableCellBody>
  //           );
  //         } else {
  //           return (
  //             <StyledTableCellBody key={index} align="right">
  //               {cellValue}
  //             </StyledTableCellBody>
  //           );
  //         }
  //       })}
  //     </TableRow>
  //   );
  // });

  const handleRowSelect = useCallback((event, id) => {
    handleClick(event, id);
  }, [handleClick]);

  const TableBodyCode = React.memo(() => {
    const editableRowIds =
      selected?.length && Object.keys(selected[0])?.length > 0
        ? selected.flatMap((obj) => Object.values(obj)).flat()
        : [];

    // const getRowBackgroundColor = (row, rowIndex) => {
    //   const tsfErr = row?.ERROR_MESSAGE?.length > 0 ?? false;
    //   const highlight = highlightRows.includes(row.SR_NO);

    //   if (tsfErr) return selectedRow === row.SR_NO ? "#FF6666" : "#FF9999";
    //   if (selectedRow === row.SR_NO) return "#CDF0FF";
    //   if (highlight) return "#FFF2B2";
    //   return "rgba(255,255,255,0.5)";
    // };

    const getRowBackgroundColor = useCallback((row, rowIndex) => {
      const tsfErr = row?.ERROR_MESSAGE?.length > 0 ?? false;
      const highlight = highlightRows.includes(row.SR_NO);

      // GLASS CHANGE ✦ – use translucent tints so container glass shows through
      if (tsfErr)
        return selectedRow === row.SR_NO
          ? "rgba(239, 68, 68, 0.35)"   // error + selected  → rose glass
          : "rgba(239, 68, 68, 0.18)";  // error only        → faint rose glass
      if (selectedRow === row.SR_NO)
        return "rgba(99, 102, 241, 0.22)";  // selected row  → indigo glass
      if (highlight)
        return "rgba(250, 204, 21, 0.18)";  // highlighted   → amber glass
      // Default alternating rows – very subtle glass wash
      return rowIndex % 2 === 0
        ? "rgba(255, 255, 255, 0.5)"
        : "rgba(255, 255, 255, 0.4)";
    }, [selectedRow, highlightRows]);;

    const handleRowDPDChange = (name, value, index) => {
      if (!value) return;
      const updates = {};
      updates[name] = value?.CODE || value?.LABEL;

      if (name === "LOCATION_TYPE" && pageName === "LOCDIST") {
        const invalidRow = currentPageVisibleRows.find(
          (row) =>
            ((!row.LOCATION_TYPE && !row.LOCATION && !row.NAME) ||
              (row.LOCATION_TYPE &&
                !row.LOCATION &&
                !row.NAME &&
                !row.QUANTITY)) &&
            row.SR_NO !== index
        );

        if (invalidRow) {
          setOpenDialog(true);
          setDialogData(`Please Add Location`);
          setSelectedRow(invalidRow.SR_NO);
          setSelected([{ 0: [invalidRow.SR_NO] }]);
          return;
        }
        updates["LOC_TYPE"] = value?.CODE;
        updates[name] = value?.LABEL;
      }

      setIsChanged((prev) => [...prev, index]);
      // Define the field updates based on the selected dropdown

      if (
        swtichDPD?.LOCATION &&
        currentPageVisibleRows[0] &&
        "NAME" in currentPageVisibleRows[0]
      ) {
        if (name === "LOCATION") {
          updates.NAME = value?.DESC;
        } else if (name === "LOCATION_TYPE") {
          const prevLocType = currentPageVisibleRows.find(
            (obj) => obj.SR_NO === index
          )?.LOCATION_TYPE;

          if (prevLocType !== value?.CODE) {
            updates.NAME = "";
            updates.LOCATION = "";
          }
        }
      }

      // Single row update function reused for all 3 state variables
      const updateRows = (rows) =>
        rows.map((obj) => (obj.SR_NO === index ? { ...obj, ...updates } : obj));

      setTableData(updateRows);
      setFilteredData(updateRows);
      setcurrentPageRows(updateRows);
      setCurrentPageVisibleRows(updateRows);
      // handleEditRow(updateRows,index)
    };

    const handleRowChange = (e, col, index) => {
      const value = e.target.textContent;
      // Integer: only digits
      const intRegex = /^\d+$/;
      // Decimal: digits with optional decimal point and fraction (e.g. 12 or 12.34)
      const decimalRegex = /^\d+(\.\d+)?$/;

      let val = null;
      if (
        defaultEdit.includes(col) &&
        value !== "" &&
        (!/^\d+$/.test(value) || Number(value) === 0)
      ) {
        setOpenDialog(true);
        setDialogData("Please provide a valid number.");
        return;
      }
      let finalValue = value;
      const modifiedData = tableData.map((row, rowIndex) => {
        if (row.SR_NO === index) {
          return { ...row, [col]: val || finalValue };
        }
        return row;
      });

      const modifiedFilteredData = filteredData.map((row, rowIndex) => {
        if (row.SR_NO === index) {
          return { ...row, [col]: val || finalValue };
        }
        return row;
      });
      const pageData = modifiedData
        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
        .filter((row) => row !== undefined);
      setCurrentPageVisibleRows(pageData);
      setTableData(modifiedData);
      setFilteredData(modifiedFilteredData);
      if (!isChanged.includes(index)) {
        setIsChanged([...isChanged, index]);
      }
      handleEditRow(pageData, index);
    };

    const handleCheckboxToggle = (col, index, event) => {
      const isChecked = event.target.checked;

      const modifiedData = tableData.map((row, rowIndex) => {
        if (row.SR_NO === index) {
          return { ...row, [col]: isChecked ? "Y" : "N" };
        }
        return row;
      });
      const modifiedFilteredData = filteredData.map((row, rowIndex) => {
        if (row.SR_NO === index) {
          return { ...row, [col]: isChecked ? "Y" : "N" };
        }
        return row;
      });

      const pageData = modifiedData
        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
        .filter((row) => row !== undefined);

      setCurrentPageVisibleRows(pageData);
      setTableData(modifiedData);
      setFilteredData(modifiedFilteredData);
      if (!isChanged.includes(index)) {
        setIsChanged([...isChanged, index]);
      }
      handleEditRow(pageData, index);
    };

    //Editing the Date Column in grid
    const handleRowDate = (e) => {
      const { name, value, index } = e.target;

      // if (!name.toLowerCase().includes('trn_date')) return;

      const updatedValue = value
        ? (() => {
          const dateObj = new Date(value);
          const month = String(dateObj.getMonth() + 1).padStart(2, "0");
          const day = String(dateObj.getDate()).padStart(2, "0");
          const year = dateObj.getFullYear();
          return `${month}-${day}-${year}`;
        })()
        : "";

      const modifiedData = tableData.map((row, rowIndex) =>
        row.SR_NO === index ? { ...row, [name]: updatedValue } : row
      );
      const modifiedFilteredData = filteredData.map((row, rowIndex) =>
        row.SR_NO === index ? { ...row, [name]: updatedValue } : row
      );
      const pageData = modifiedData.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
      );

      setCurrentPageVisibleRows(pageData);
      setTableData(modifiedData);
      setFilteredData(modifiedFilteredData);
      // if (!isChanged.includes(index)) { /* SUBMIT BUTTON ENABLE ON VALUE CHANGE */
      //     setIsChanged([...isChanged, index]);
      // }
      handleEditRow(pageData, index);
    };

    const rowClick = (row) => {
      if (pageName === "LOCDIST") {
        if (
          row.LOCATION_TYPE?.length > 0 &&
          selectedRow !== row.SR_NO &&
          (!row.LOCATION || row.LOCATION.length === 0)
        ) {
          setOpenDialog(true);
          setDialogData("Please Add Location.");
        }
      }
      handleRowClick(row);
      setSelectedRow(row.SR_NO);
    };

    const sumByKey = (tableData, key) => {
      if (!Array.isArray(tableData) || tableData.length === 0) return 0;

      return tableData.reduce((total, obj) => {
        if (obj.hasOwnProperty(key) && !isNaN(obj[key])) {
          return total + Number(obj[key]);
        }
        return total;
      }, 0);
    };

    // 1. Before the .map(), get the array of IDs for the CURRENT page
    const currentSelections = (selected[0] && selected[0][page]) || [];

    // 2. Convert to a Set for O(1) lookup speed
    const selectionSet = new Set(currentSelections);

    const sortedRows = useMemo(() => {
      return stableSort(currentPageVisibleRows, getComparator(order, orderBy));
    }, [currentPageVisibleRows, order, orderBy]);

    return (
      <>
        {currentPageVisibleRows.length > 0 &&
          sortedRows.map(
            (row, rowIndex) => {
              // const isSelected = (sr_no) => {
              //   const rowIndex = tableData.findIndex(
              //     (row) => row.SR_NO === sr_no
              //   );
              //   if (rowIndex === -1) return; // SR_NO not found

              //   const pageNumber = Math.floor(rowIndex / rowsPerPage);
              //   return (
              //     selected.length &&
              //     Object.keys(selected[0]).length > 0 &&
              //     Object.keys(selected[0]).includes(String(pageNumber)) &&
              //     selected[0][pageNumber].indexOf(sr_no) !== -1
              //   );
              // };

              //const isSelected = (name) => (selected.length && Object.keys(selected[0]).length > 0 && Object.keys(selected[0]).includes(String(page))) ? selected[0][page].indexOf(name) !== -1 : false;

              // const isItemSelected = isSelected(row.SR_NO);
              const isItemSelected = selectionSet.has(row.SR_NO);
              const labelId = `enhanced-table-checkbox-${rowIndex}`;
              const isEditable = editableRowIds.includes(row.SR_NO);

              // console.log("isItemSelected: ", row.SR_NO, isItemSelected);

              return (
                <TableRow
                  key={row.SR_NO}
                  onClick={() => rowClick(row)}
                  onDoubleClick={() => handleView && handleView(row)}
                  sx={{
                    // GLASS CHANGE ✦ – smooth spring-like transition for lift effect
                    transition: "all 0.22s cubic-bezier(0.4, 0, 0.2, 1)",
                    cursor: "pointer",

                    // GLASS CHANGE ✦ – lift row on hover (3-D floating card effect)
                    "&:hover": {
                      background: "rgba(99, 102, 241, 0.10)",
                      transform: "translateY(-1px)",
                      boxShadow:
                        "0 4px 20px rgba(99, 102, 241, 0.18), inset 0 0 0 1px rgba(99,102,241,0.15)",
                    },
                  }}
                  style={{
                    // GLASS CHANGE ✦ – uses the updated getRowBackgroundColor (Change 1)
                    backgroundColor: getRowBackgroundColor(row, rowIndex),
                  }}
                >
                  {Enable_Checkbox_Tag_Indicator && (
                    <TableCell
                      padding="checkbox"
                      sx={{
                        padding: 0,
                        width: "10px",
                        borderRight: "1px solid #ccc",
                        height: "20px",
                      }}
                    >
                      <Checkbox
                        size="small"
                        color="primary"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleRowSelect(event, row?.SR_NO);
                        }}
                        checked={isItemSelected}
                        disabled={RmvChkBox || freeze}
                        inputProps={{ "aria-labelledby": labelId }}
                        sx={{
                          padding: 0,
                          textAlign: "center",
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          margin: '0px',
                          // color: "#94a3b8", 
                          "&.Mui-checked": {
                            color: "#6366f1",
                          },
                          // 🔥 DISABLED (unchecked)
                          "&.Mui-disabled": {
                            color: "rgba(255,255,255,0.3)",
                          },

                          // 🔥 DISABLED + CHECKED (IMPORTANT)
                          "&.Mui-checked.Mui-disabled": {
                            color: "rgba(99,202,241,0.4)",
                          },
                        }}
                      />
                    </TableCell>
                  )}

                  {ManageHeaderData.map((key, index) => {
                    if (key === "SR_NO") return null;
                    const rowCol = headColumns.find((col) => col.id === key);
                    const col = rowCol?.id;
                    const cellValue = row[col];
                    const keyLower = key.toLowerCase();

                    const dynamicDescKeys = ManageHeaderData.filter((key) => {
                      const rowCol = headColumns.find((col) => col.id === key);
                      const col = rowCol?.id;
                      const value = row[col];

                      return typeof value === "string" && value.length >= 12;
                    });

                    const descripArray = [
                      "_desc",
                      "description",
                      "error_message",
                      "name",
                      ...dynamicDescKeys,
                    ];

                    const isIconDesc =
                      (descripArray.some((sub) => keyLower.includes(sub)) ||
                        key in descField) &&
                      cellValue?.length > 0;

                    const isEditDate =
                      editableCols?.includes(col) &&
                      isEditable;
                    const isEditableCol =
                      editableCols?.includes(col) && isEditable && !isEditDate;
                    const defEditQL = defaultEdit.includes(col); //tableName.toUpperCase().includes("QUANTITY LIMITS") && defaultEdit.includes(col);
                    const isDropdownCol =
                      dropDownCol?.includes(col) && isEditable;
                    // DROP DOWN SELECTION
                    const switchOptionsExist =
                      dropDownVal?.SWITCH &&
                      Object.prototype.hasOwnProperty.call(
                        dropDownVal.SWITCH,
                        col
                      );
                    const options = switchOptionsExist
                      ? dropDownVal.SWITCH[col]?.[row[swtichDPD[col]]] || []
                      : dropDownVal[col] || [];

                    if (options.length > 0) {
                      const selectedValue = options.find(
                        (obj) =>
                          obj.CODE === row[col] ||
                          (col === "TRN_TYPE" &&
                            obj.LABEL?.toUpperCase() ===
                            row?.TRN_NAME?.toUpperCase()) ||
                          obj.LABEL === row[col]
                      )
                    }
                    const istoggCols =
                      toggleColumns.includes(col) ||
                      editableRowIds.includes(row.SR_NO);

                    // const maxColumnsValues = createKeyLengthObject(
                    //   currentPageVisibleRows
                    // );
                    // const EditableCell = React.memo(({ value, onChange, rowId, col }) => {
                    //   return (
                    //     <TextField
                    //       name={col}
                    //       value={value ?? ""}
                    //       onChange={(e) => onChange(e, col, rowId)}
                    //       autoComplete="off"
                    //       InputProps={{ style: { fontSize: 12, height: "22px" } }}
                    //       inputProps={{
                    //         maxLength: 20,
                    //         style: {
                    //           background: "rgba(255,255,255,0.5)",
                    //           padding: "0px 0px 0px 5px",
                    //           height: "22px",
                    //         },
                    //       }}
                    //     />
                    //   );
                    // });
                    // Check if the column is 'NON_SCALING'
                    if (toggleColumns.includes(key)) {
                      return (
                        <TableCell
                          key={index}
                          sx={{
                            padding: 0,
                            textAlign: "center",
                            height: "20px",
                          }}
                        >
                          <Checkbox
                            size="small"
                            color="primary"
                            checked={cellValue === "Y"} // If the value is 'true', checkbox will be checked
                            disabled={!istoggCols || freeze}
                            onClick={(e) =>
                              handleCheckboxToggle(col, row.SR_NO, e)
                            }
                            sx={{
                              padding: 0,
                              textAlign: "center",
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                            }}
                          />
                        </TableCell>
                      );
                    } else if (isEditDate) {
                      return (
                        <TableCell
                          key={index}
                          sx={{
                            padding: 0,
                            textAlign: "left",
                            fontSize: "12px",
                            verticalAlign: "left",
                            height: "20px",
                          }}
                        // contentEditable
                        // onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                        // onInput={(e) => handleRowChange(e, col, row.SR_NO)}
                        // suppressContentEditableWarning
                        >
                          <div
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <DatePicker
                              autoComplete="off"
                              selected={
                                row[col].length > 0 ? new Date(row[col]) : null
                              }
                              onChange={(date) =>
                                handleRowDate({
                                  target: {
                                    name: col,
                                    value: date,
                                    index: row?.SR_NO,
                                  },
                                })
                              }
                              onChangeRaw={(event) => event.preventDefault()}
                              minDate={new Date()}
                              placeholderText="MM-DD-YY"
                              dateFormat="MM-dd-yy"
                              showYearDropdown
                              showMonthDropdown
                              scrollableMonthYearDropdown
                              scrollableYearDropdown
                              yearDropdownItemNumber={300}
                              className="date-picker"
                              popperPlacement="bottom-start"
                              customInput={
                                <TextField
                                  inputProps={{
                                    style: {
                                      fontSize: "12px",
                                      textAlign: "left",
                                      padding: "0px 0px",
                                    },
                                  }}
                                  InputProps={{
                                    endAdornment: (
                                      <Box
                                        sx={{
                                          display: "flex",
                                          alignItems: "center",
                                          gap: "4px",
                                          "& .hoverable-icon": {
                                            padding: "3px",
                                            borderRadius: "4px",
                                            cursor: "pointer",
                                            transition: "background-color 0.2s",
                                            "&:hover": {
                                              backgroundColor: "#e0e0e0",
                                            },
                                          },
                                        }}
                                      >
                                        <span
                                          className="hoverable-icon"
                                          style={{
                                            marginTop: "3px",
                                            padding: "0px",
                                          }}
                                        >
                                          <CalendarTodayIcon
                                            style={{ fontSize: "10px" }}
                                          />
                                        </span>

                                        {row[col]?.length > 0 && (
                                          <span
                                            className="hoverable-icon"
                                            style={{
                                              marginTop: "3px",
                                              padding: "0px",
                                            }}
                                            onClick={() =>
                                              handleRowDate({
                                                target: {
                                                  name: col,
                                                  value: "",
                                                  index: row?.SR_NO,
                                                },
                                              })
                                            }
                                          >
                                            <BsFillEraserFill
                                              fontSize="medium"
                                              style={{ fontSize: "10px" }}
                                            />
                                          </span>
                                        )}
                                      </Box>
                                    ),
                                    sx: {
                                      "& input::placeholder": {
                                        fontSize: "10px",
                                      },
                                      fontSize: 12,
                                      padding: "5px",
                                      height: "20px",
                                      textAlign: "left",
                                      background: "rgba(255,255,255,0.5)",
                                      backdropFilter: "blur(6px)",
                                    },
                                  }}
                                  disabled={freeze}
                                />
                              }
                            />
                          </div>
                        </TableCell>
                      );
                    } else if (isEditableCol || defEditQL) {
                      return (
                        <TableCell
                          key={index}
                          sx={{
                            padding: 0,
                            textAlign: "left",
                            fontSize: "12px",
                            verticalAlign: "left",
                            height: "20px",
                          }}
                        >
                          <div
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Box
                              contentEditable={!freeze}
                              suppressContentEditableWarning={true}
                              onBlur={(e) => handleRowChange(e, col, row.SR_NO)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === "Tab") {
                                  e.preventDefault(); // stop default Tab/Enter behavior
                                  handleRowChange(e, col, row.SR_NO);
                                }
                              }}
                              sx={{
                                // backgroundColor: "white",
                                padding: "1px 3px",
                                height: "21px",
                                minHeight: "21px",
                                lineHeight: "21px",
                                // border: "1px solid lightgray",
                                borderRadius: "3px",
                                background: "rgba(255,255,255,0.5)",
                                backdropFilter: "blur(6px)",
                                border: "1px solid rgba(0,0,0,0.1)",
                                borderRadius: "6px",
                              }}
                            >
                              {row[col]}
                            </Box>
                          </div>
                        </TableCell>
                      );
                    } else if (isDropdownCol) {
                      return (
                        <TableCell
                          key={index}
                          sx={{
                            padding: 0,
                            textAlign: "center",
                            fontSize: "12px",
                            height: "20px",
                          }}
                        >
                          {/* <Select
                                                          name={col}
                                                          maxMenuHeight={150}
                                                          classNamePrefix="mySelect"
                                                          getOptionLabel={option => `${option.mode}`}
                                                          getOptionValue={option => option.code}
                                                          options={dropDownVal[col] || []}
                                                          isSearchable
                                                          value={(dropDownVal[col] || []).filter(obj => obj.code === cellValue)}
                                                          isClearable
                                                          closeMenuOnSelect
                                                          hideSelectedOptions={false}
                                                          styles={styleSelectCell}
                                                      /> */}
                          <div
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {/* <Select
                                                              name={col}
                                                              isSearchable={true}
                                                              menuPlacement={
                                                                  row.SR_NO < Math.ceil(row.SR_NO / rowsPerPage) * rowsPerPage - Math.floor((rowsPerPage / 2) - 1)
                                                                      ? "bottom"
                                                                      : "top"
                                                              }
                                                              getOptionLabel={option =>
                                                                  option.DESC
                                                                      ? `${option.LABEL} - ${option.DESC.length > 10 ? option.DESC.substring(0, 10) + '...' : option.DESC}`
                                                                      : `${option.LABEL}`
                                                              }
                                                              getOptionValue={option => option.LABEL}
                                                              options={dropDownVal[col]}
                                                              onChange={(val) => handleRowDPDChange(col, val, row.SR_NO)}
                                                              value={(dropDownVal[col] || []).find(
                                                                  obj =>
                                                                      obj.CODE === row[col] ||
                                                                      (col === 'TRN_TYPE' && obj.LABEL?.toUpperCase() === row?.TRN_NAME?.toUpperCase())
                                                              )}
                                                              isClearable={false}
                                                              closeMenuOnSelect
                                                              styles={styleSelectCell}
                                                          /> */}
                            <Select
                              name={col}
                              isSearchable={true}
                              menuPlacement={
                                row.SR_NO <
                                  Math.ceil(row.SR_NO / rowsPerPage) *
                                  rowsPerPage -
                                  Math.floor(rowsPerPage / 2 - 1)
                                  ? "bottom"
                                  : "top"
                              }
                              getOptionLabel={(option) =>
                                option.DESC
                                  ? `${option.LABEL} - ${option.DESC.length > 10
                                    ? option.DESC.substring(0, 10) + "..."
                                    : option.DESC
                                  }`
                                  : `${option.LABEL}`
                              }
                              getOptionValue={(option) => option.LABEL}
                              options={options}
                              value={selectedValue}
                              onChange={(val) =>
                                handleRowDPDChange(col, val, row.SR_NO)
                              }
                              isClearable={false}
                              closeMenuOnSelect
                              styles={styleSelectCell}
                            />
                          </div>
                        </TableCell>
                      );
                    } else if (isIconDesc) {
                      return (
                        // <StyledTableCellBody
                        //   key={index}
                        //   align="right"
                        //   sx={{
                        //     padding: "0px 0px 0px 3px",
                        //     textAlign: "left",
                        //     fontSize: "12px",
                        //     whiteSpace: "nowrap",
                        //     overflow: "hidden",
                        //     textOverflow: "ellipsis",
                        //     maxWidth: "100px",
                        //     borderRight: "1px solid #ccc",
                        //   }}
                        // >
                        //   <Box display="flex" justifyContent="space-between">
                        //     <InputLabel
                        //       sx={{
                        //         paddingTop: "3px",
                        //         fontSize: "12px",
                        //         color: "rgb(10, 10, 10)",
                        //         whiteSpace: "nowrap",
                        //         overflow: "hidden",
                        //         textOverflow: "ellipsis",
                        //       }}
                        //     >
                        //       {cellValue}
                        //     </InputLabel>
                        //     <Button
                        //       sx={{
                        //         color: "#6396f1",
                        //         padding: 0,
                        //         "&:hover": { backgroundColor: "transparent" },
                        //       }}
                        //       size="small"
                        //       onClick={() => {
                        //         const descText =
                        //           key in descField
                        //             ? `${row[col]}-${row[descField[key]]}`
                        //             : String(row[key]);
                        //         setOpenDialog(true);
                        //         setDialogData(descText);
                        //       }}
                        //       startIcon={<InfoIcon style={{ fontSize: 16, }} />}
                        //     />
                        //   </Box>
                        // </StyledTableCellBody>
                        <StyledTableCellBody
                          key={index}
                          align="left"
                          sx={{
                            padding: "0px 2px 0px 3px",
                            // The cell clips at column width – no hardcoded maxWidth
                            overflow: "hidden",
                            borderRight: "1px solid rgba(255,255,255,0.07)",
                          }}
                        >
                          {/*
                 * Layout: flex row, text takes all remaining space (minWidth:0
                 * is CRITICAL – without it flex children don't shrink below
                 * their content size and overflow instead of truncating).
                 * Icon is shrink:0 so it always stays fully visible on the right.
                 *
                 * Result: "Tarun Vardh…  [ⓘ]"
                 */}
                          <Box
                            display="flex"
                            alignItems="center"
                            sx={{ width: "100%", gap: "2px" }}
                          >
                            {/* ── Truncated text ─── */}
                            <InputLabel
                              sx={{
                                flex: "1 1 0",          // grow, shrink, basis:0
                                minWidth: 0,            // CRITICAL: allows flex child to shrink
                                fontSize: "12px",
                                color: "inherit",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                paddingTop: "2px",
                                lineHeight: "1.4",
                                cursor: "default",
                              }}
                              title={cellValue}         // full value on native tooltip
                            >
                              {cellValue}
                            </InputLabel>

                            {/* ── Info icon pinned to right, never truncated ─── */}
                            <IconButton
                              size="small"
                              sx={{
                                flex: "0 0 auto",       // never shrink or grow
                                padding: "1px",
                                color: "#64748b",
                                "&:hover": {
                                  color: "#6366f1",
                                  backgroundColor: "rgba(99,102,241,0.10)",
                                },
                                borderRadius: "4px",
                                transition: "color 0.15s, background 0.15s",
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                const descText =
                                  key in descField
                                    ? `${row[col]}-${row[descField[key]]}`
                                    : String(row[key]);
                                setOpenDialog(true);
                                setDialogData(descText);
                              }}
                            >
                              <InfoIcon style={{ fontSize: 14 }} />
                            </IconButton>
                          </Box>
                        </StyledTableCellBody>
                      );
                    } else if (
                      Array.isArray(cellValue) &&
                      cellValue.length > 0
                    ) {
                      return (
                        <StyledTableCellBody
                          key={index}
                          align="left"
                          sx={{
                            padding: "0px 0px 0px 3px",
                            fontSize: "12px",
                            whiteSpace: "normal",
                            lineHeight: "16px", //verticalAlign: "top",
                          }}
                        >
                          {cellValue.map((val, i) => {
                            const cellKey = `${row.SR_NO}-${i}`; // unique identifier
                            return (
                              <Box
                                key={i}
                                onClick={() => setSelectedCell(cellKey)} //rgba(82, 151, 248, 1)
                                sx={{
                                  display: "block",
                                  backgroundColor:
                                    selectedCell === cellKey
                                      ? "rgba(240, 243, 90, 1)"
                                      : "transparent", // change color on click
                                  borderBottom:
                                    i !== cellValue.length - 1
                                      ? "1px solid #ccc"
                                      : "none",
                                  paddingBottom: "2px",
                                  width: "100%", //background: rowIndex % 2 === 0 ? "#DCDCDC"  : "#F2F2F2",
                                  marginBottom: "2px",
                                  justifyItems: "start", //width:  `${calculateWidth(maxColumnsValues[key].toString(), key) + 5}px`

                                }}
                              >
                                {val}
                              </Box>
                            );
                          })}
                        </StyledTableCellBody>
                      );
                    } else {
                      return (
                        <StyledTableCellBody key={index} align="right">
                          {cellValue}
                        </StyledTableCellBody>
                      );
                    }
                  })}
                </TableRow>
                // <TableRowMemo key={row.SR_NO} row={row} rowIndex={rowIndex} {...props} />
              );
            }
          )}
        {/* Empty filler rows */}
        {[
          // First: empty filler rows
          ...(currentPageVisibleRows.length <
            (isScreenBigger ? rowsPerPage : defaultEmptyRows)
            ? Array.from({
              length:
                (isScreenBigger ? rowsPerPage : defaultEmptyRows) -
                currentPageVisibleRows.length,
            }).map((_, i) => (
              <TableRow
                key={`empty-${i}`}
                sx={{
                  // GLASS CHANGE ✦ – near-invisible glass placeholder row
                  background: "rgba(255, 255, 255, 0.015)",
                  borderBottom: "1px solid rgba(255,255,255,0.04)",
                }}
              >
                {Enable_Checkbox_Tag_Indicator && (
                  <TableCell
                    padding="checkbox"
                    sx={{
                      padding: 0,
                      width: "10px",
                      borderRight: "1px solid #ccc",
                    }}
                  >
                    <Checkbox
                      size="small"
                      color="primary"
                      disabled
                      sx={{
                        padding: 0,
                        display: "flex",
                        justifyContent: "center",
                        color: "#94a3b8",
                        "&.Mui-checked": {
                          color: "#6366f1",
                        },
                      }}
                    />
                  </TableCell>
                )}
                {ManageHeaderData.map(
                  (key) =>
                    key !== "SR_NO" && (
                      <StyledTableCellBody
                        key={key}
                        align="right"
                        sx={{
                          fontFamily: "system-ui",
                          textAlign: "left",
                          fontSize: "75%",
                          padding: "0px 0px 0px 3px",
                          height: "20px",
                        }}
                      />
                    )
                )}
              </TableRow>
            ))
            : []),

          // Second: aggregate row (only if aggregateColumns exist)
          ...(aggregateColumns.length > 0
            ? [
              <TableRow
                key="aggregate-row"
                style={{
                  background: "rgba(255,255,255,0.6)",
                  backdropFilter: "blur(10px)",
                  fontWeight: 600,
                  position: "sticky",
                  top: -1,
                  zIndex: 2,
                }}
              >
                {Enable_Checkbox_Tag_Indicator && (
                  <WhiteCell
                    align="right"
                    sx={{
                      fontFamily: "system-ui",
                      textAlign: "left",
                      fontSize: "75%",
                      padding: 0,
                      height: "22px",
                    }}
                  ></WhiteCell>
                )}
                {ManageHeaderData.map(
                  (key) =>
                    key !== "SR_NO" && (
                      <>
                        <WhiteCell
                          key={key}
                          align="right"
                          sx={{
                            fontFamily: "system-ui",
                            textAlign: "left",
                            fontSize: "75%",
                            padding: 0,
                            height: "22px",
                            paddingLeft: "3px",
                            background: aggregateColumns.includes(key)
                              ? "#bc8f8f"
                              : "",
                          }}
                        >
                          {aggregateColumns.includes(key)
                            ? sumByKey(currentPageVisibleRows, key)
                            : ""}
                        </WhiteCell>
                      </>
                    )
                )}
              </TableRow>,
            ]
            : []),
        ]}
      </>
    );
  });

  // Main return block
  return (
    <>
      <PageLoader open={screenLoading} />

      <Box
        component="fieldset"
        display="inline-block"
        sx={{
          // GLASS CHANGE ✦ – frosted outer card
          padding: "0px",
          borderRadius: "14px",

          // Multi-layer glass surface
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
          backdropFilter: "blur(24px) saturate(180%)",
          WebkitBackdropFilter: "blur(24px) saturate(180%)",

          // Glass edge border (top-left corner brightest for light-source illusion)
          border: "1px solid rgba(255, 255, 255, 0.12)",

          // 3-D layered shadow: ambient + indigo glow
          boxShadow:
            "0 8px 32px rgba(0,0,0,0.45), 0 2px 8px rgba(99,102,241,0.15), inset 0 1px 0 rgba(255,255,255,0.1)",

          width: isScreenBigger ? cWidth : sWidth,
          overflow: "hidden", margin: "0px"
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: reportFlag ? "space-between" : "flex-start",
              alignItems: "center",
            }}
          >
            {/* Left content */}
            {partialVFlag && (
              <div
                style={{
                  paddingLeft: "8px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <Checkbox
                  size="small"
                  color="primary"
                  checked={pvCheck}
                  onClick={handlePartialView}
                  sx={{
                    padding: 0,
                    textAlign: "center",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                />
                <span
                  style={{
                    marginLeft: "5px",
                    fontSize: "12px",
                    fontWeight: "bold",
                  }}
                >
                  Partial View
                </span>
              </div>
            )}

            {/* Right content */}
            {reportFlag && (
              <InputLabel
                sx={{
                  fontWeight: "bold",
                  fontSize: "14px",
                  margin: "5px 0px 5px 5px",
                  display: "flex",
                  color: "black",
                }}
              >
                {tableName}
              </InputLabel>
            )}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: partialVFlag ? "space-between" : "flex-end",
              alignItems: "center",
            }}
          >
            {/* <div>

                            {buttonProps && (
                                <Button
                                    variant={buttonProps.variant || "contained"}
                                    type={buttonProps.type || "button"}
                                    sx={buttonProps.sx}
                                    startIcon={buttonProps.startIcon}
                                    disabled={buttonProps.disabled}
                                    onClick={buttonProps.onClick}
                                >
                                    {buttonProps.text}
                                </Button>
                            )}

                        </div> */}
            {/* Render Button only if buttonProps is passed 
            Buttons in table managecolumns header side
            */}
            <div style={{ display: "flex", gap: "8px" }}>
              {Array.isArray(buttonProps) &&
                buttonProps.map((btn) => (
                  <Button
                    key={btn.key}
                    variant={btn.variant || "contained"}
                    type={btn.type || "button"}
                    sx={btn.sx}
                    startIcon={btn.startIcon}
                    disabled={btn.disabled}
                    onClick={btn.onClick}
                  >
                    {btn.text}
                  </Button>
                ))}
            </div>

            {/* ── Column Width Controls ───────────────────────────────────────── */}
            <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
              {/* Expand All: every column → MAX_WIDTH */}
              <IconButton
                size="small"
                title="Expand all columns"
                onClick={expandAll}
                sx={{
                  color: "#94a3b8",
                  background: "rgba(255,255,255,0.06)",
                  backdropFilter: "blur(8px)",
                  border: "1px solid rgba(255,255,255,0.10)",
                  borderRadius: "6px",
                  padding: "3px 6px",
                  fontSize: "11px",
                  gap: "3px",
                  "&:hover": {
                    background: "rgba(99,102,241,0.15)",
                    color: "#818cf8",
                    border: "1px solid rgba(99,102,241,0.35)",
                  },
                  transition: "all 0.18s ease",
                }}
              >
                <span style={{ fontSize: "12px", letterSpacing: "1px" }}>↔</span>
                <span style={{ fontSize: "10px", fontWeight: 600 }}>Expand</span>
              </IconButton>

              {/* Collapse / Reset All: every column → auto-calculated default */}
              <IconButton
                size="small"
                title="Reset all column widths to default"
                onClick={collapseAll}
                sx={{
                  color: "#94a3b8",
                  background: "rgba(255,255,255,0.06)",
                  backdropFilter: "blur(8px)",
                  border: "1px solid rgba(255,255,255,0.10)",
                  borderRadius: "6px",
                  padding: "3px 6px",
                  fontSize: "11px",
                  gap: "3px",
                  "&:hover": {
                    background: "rgba(99,102,241,0.15)",
                    color: "#818cf8",
                    border: "1px solid rgba(99,102,241,0.35)",
                  },
                  transition: "all 0.18s ease",
                }}
              >
                <span style={{ fontSize: "12px" }}>⇔</span>
                <span style={{ fontSize: "10px", fontWeight: 600 }}>Reset</span>
              </IconButton>
            </div>

            {Enable_InputSearch_Indicator && (
              // <div
              //   style={{
              //     flex: "0",
              //     // GLASS CHANGE ✦ – frosted glass pill button
              //     background: isSHovered
              //       ? "rgba(99, 102, 241, 0.20)"
              //       : "rgba(255, 255, 255, 0.07)",
              //     backdropFilter: "blur(8px)",
              //     border: "1px solid rgba(255,255,255,0.12)",
              //     borderRadius: "8px",
              //     padding: "0px 8px",
              //     margin: "2px",
              //     height: "30px",
              //     minHeight: "30px",
              //     display: "flex",
              //     alignItems: "center",
              //     cursor: "pointer",
              //     transition: "all 0.18s ease",
              //     boxShadow: isSHovered
              //       ? "0 4px 14px rgba(99,102,241,0.25)"
              //       : "0 2px 6px rgba(0,0,0,0.2)",
              //   }}
              //   title="Search"
              //   onMouseEnter={() => {
              //     setIsHovered(true);
              //   }}
              //   onMouseLeave={() => {
              //     setIsHovered(false);
              //   }}
              //   onClick={handleToggle}
              // >
              //   <ManageSearchIcon
              //     variant="contained"
              //     style={{
              //       backgroundColor: isSHovered ? "#f5f5f5" : "white",
              //       //border:"1px solid blue",
              //       marginTop: "2px",
              //     }}
              //     title="Search"
              //   />
              // </div>
              <div
                style={{
                  position: "relative",
                  flex: "0",

                  // 🔥 TRUE GLASS (NO WHITE BG)
                  background: "rgba(255,255,255,0.08)",
                  backdropFilter: "blur(14px)",
                  WebkitBackdropFilter: "blur(14px)",

                  border: "1px solid rgba(255,255,255,0.2)",
                  borderRadius: "10px",

                  height: "32px",
                  width: "36px",

                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",

                  cursor: "pointer",
                  overflow: "hidden",

                  transition: "all 0.25s ease",

                  // 🔥 DEPTH
                  boxShadow: isSHovered
                    ? "0 8px 25px rgba(99,102,241,0.4)"
                    : "0 3px 10px rgba(0,0,0,0.3)",

                  transform: isSHovered ? "translateY(-2px)" : "translateY(0)",
                }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onClick={(e) => {
                  handleToggle();

                  // 🔥 RIPPLE EFFECT
                  const ripple = document.createElement("span");
                  ripple.style.position = "absolute";
                  ripple.style.borderRadius = "50%";
                  ripple.style.background = "rgba(255,255,255,0.4)";
                  ripple.style.transform = "scale(0)";
                  ripple.style.animation = "ripple 600ms linear";
                  ripple.style.width = ripple.style.height = "100px";
                  ripple.style.left = `${e.nativeEvent.offsetX - 50}px`;
                  ripple.style.top = `${e.nativeEvent.offsetY - 50}px`;

                  e.currentTarget.appendChild(ripple);

                  setTimeout(() => ripple.remove(), 600);
                }}
              >
                {/* 🔥 SHINE EFFECT */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: "-100%",
                    width: "100%",
                    height: "100%",
                    background:
                      "linear-gradient(120deg, transparent, rgba(255,255,255,0.4), transparent)",
                    transition: "0.5s",
                    transform: isSHovered ? "translateX(200%)" : "translateX(0)",
                  }}
                />

                {/* 🔥 ICON (NO BACKGROUND!) */}
                <ManageSearchIcon
                  style={{
                    color: isSHovered ? "#fff" : "#cbd5f5",
                    fontSize: "18px",
                    transition: "0.2s",
                    background: "transparent", // 🔥 IMPORTANT
                  }}
                />
              </div>
            )}

            {tableName.length > 0 && Enable_CSVDownload_Indicator && (
              // <div
              //   title="Download"
              //   // style={{
              //   //   flex: "0",
              //   //   borderRadius: "20%",
              //   //   padding: "0px 0px 0px 5px",
              //   //   margin: "2px",
              //   //   height: "30px",
              //   //   minHeight: "30px",
              //   //   display: "flex",
              //   //   alignItems: "center",
              //   // }}
              //   style={{
              //     flex: "0",

              //     // 🔥 GLASS BACKGROUND
              //     // background: isSHovered1
              //     //   ? "rgba(255,255,255,0.25)"
              //     //   : "rgba(255,255,255,0.1)",

              //     backdropFilter: "blur(12px)",
              //     WebkitBackdropFilter: "blur(12px)",

              //     border: "1px solid rgba(255,255,255,0.25)",

              //     borderRadius: "10px",

              //     padding: "0px 10px",
              //     margin: "2px",

              //     height: "32px",
              //     minHeight: "32px",

              //     display: "flex",
              //     alignItems: "center",
              //     justifyContent: "center",

              //     cursor: "pointer",

              //     // 🔥 3D DEPTH
              //     // boxShadow: isSHovered1
              //     //   ? "0 6px 20px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.6)"
              //     //   : "0 2px 8px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.4)",

              //     // 🔥 SMOOTH ANIMATION
              //     transition: "all 0.25s ease",

              //     // 🔥 HOVER LIFT
              //     // transform: isSHovered1 ? "translateY(-2px)" : "translateY(0px)",
              //     "&:hover": {
              //       transform: "translateY(-2px)",
              //       boxShadow: "0 8px 25px rgba(99,102,241,0.4)",

              //       "& .icon": {
              //         color: "#fff",
              //       },

              //       "& .shine": {
              //         transform: "translateX(200%)",
              //       },
              //     },
              //   }}
              //   onClick={(e) => {
              //     setDwnldStatus(false);
              //     setOpenDialog(true);
              //     setDialogData(
              //       `Do you want to download the '${tableName}' report?`
              //     );
              //   }}
              // >
              //   <DownloadIcon
              //     fontSize="small"
              //     style={{ color: "DodgerBlue", marginTop: "3px" }}
              //   />
              // </div>
              <Box
                title="Download"
                onClick={(e) => {
                  setDwnldStatus(false);
                  setOpenDialog(true);
                  setDialogData(
                    `Do you want to download the '${tableName}' report?`
                  );
                }}
                sx={{
                  flex: "0 0 50px",

                  backdropFilter: "blur(12px)",
                  WebkitBackdropFilter: "blur(12px)",

                  border: "1px solid rgba(255,255,255,0.25)",
                  borderRadius: "10px",

                  padding: "0px 10px",
                  margin: "2px",

                  height: "30px",
                  minHeight: "30px",
                  width: '50px',

                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",

                  cursor: "pointer",
                  position: "relative",
                  overflow: "hidden",

                  transition: "all 0.25s ease",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",

                  // 🔥 HOVER WORKS HERE
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: "0 8px 25px rgba(99,102,241,0.4)",

                    "& .icon": {
                      color: "#fff",
                    },

                    "& .shine": {
                      transform: "translateX(200%)",
                    },
                  },
                }}
              >
                {/* 🔥 SHINE */}
                <Box
                  className="shine"
                  sx={{
                    position: "absolute",
                    top: 0,
                    left: "-100%",
                    width: "100%",
                    height: "100%",
                    background:
                      "linear-gradient(120deg, transparent, rgba(255,255,255,0.4), transparent)",
                    transition: "0.5s",
                  }}
                />

                {/* 🔥 ICON */}
                <DownloadIcon
                  className="icon"
                  fontSize="small"
                  style={{
                    fontSize: "20px",

                    // 🔥 ICON COLOR GLOW
                    color: "DodgerBlue",

                    transition: "all 0.25s ease",
                  }}
                />
              </Box>
            )}
            {/* {Enable_ManageColumns_Indicator && (
              <div
                title="Manage Columns"
                onMouseEnter={handleSEnter1}
                onMouseLeave={handleSLeave1}
                style={{
                  flex: "0",

                  // 🔥 GLASS BACKGROUND
                  background: isSHovered1
                    ? "rgba(255,255,255,0.25)"
                    : "rgba(255,255,255,0.1)",

                  backdropFilter: "blur(12px)",
                  WebkitBackdropFilter: "blur(12px)",

                  border: "1px solid rgba(255,255,255,0.25)",

                  borderRadius: "10px",

                  padding: "0px 10px",
                  margin: "2px",

                  height: "32px",
                  minHeight: "32px",

                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",

                  cursor: "pointer",

                  // 🔥 3D DEPTH
                  boxShadow: isSHovered1
                    ? "0 6px 20px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.6)"
                    : "0 2px 8px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.4)",

                  // 🔥 SMOOTH ANIMATION
                  transition: "all 0.25s ease",

                  // 🔥 HOVER LIFT
                  transform: isSHovered1 ? "translateY(-2px)" : "translateY(0px)",
                }}
              >
                <ViewColumnIcon
                  style={{
                    fontSize: "20px",

                    // 🔥 ICON COLOR GLOW
                    color: isSHovered1 ? "#6366f1" : "#818cf8",

                    transition: "all 0.25s ease",
                  }}
                  onClick={handleOpenDialogManageHeader}
                />
              </div>
            )} */}

            {Enable_ManageColumns_Indicator && (
              <Box
                title="Manage columns"
                sx={{
                  flex: "0 0 50px",

                  backdropFilter: "blur(12px)",
                  WebkitBackdropFilter: "blur(12px)",

                  border: "1px solid rgba(255,255,255,0.25)",
                  borderRadius: "10px",

                  padding: "0px 10px",
                  margin: "2px",

                  height: "30px",
                  minHeight: "30px",
                  width: '50px',

                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",

                  cursor: "pointer",
                  position: "relative",
                  overflow: "hidden",

                  transition: "all 0.25s ease",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",

                  // 🔥 HOVER WORKS HERE
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: "0 8px 25px rgba(99,102,241,0.4)",

                    "& .icon": {
                      color: "#fff",
                    },

                    "& .shine": {
                      transform: "translateX(200%)",
                    },
                  },
                }}
              >
                {/* 🔥 SHINE */}
                <Box
                  className="shine"
                  sx={{
                    position: "absolute",
                    top: 0,
                    left: "-100%",
                    width: "100%",
                    height: "100%",
                    background:
                      "linear-gradient(120deg, transparent, rgba(255,255,255,0.4), transparent)",
                    transition: "0.5s",
                  }}
                />

                {/* 🔥 ICON */}
                <ViewColumnIcon
                  style={{
                    fontSize: "20px",

                    // 🔥 ICON COLOR GLOW
                    color: "#f0f0f0",

                    transition: "all 0.25s ease",
                  }}
                  onClick={handleOpenDialogManageHeader}
                />
              </Box>
            )}
          </div>
        </div>

        <Paper
          elevation={0}
          sx={{
            width: isScreenBigger ? cWidth : spWidth,
            margin: "0px",
            borderRadius: "2px",

            // GLASS CHANGE ✦ – deep navy frosted glass panel (matches header cells)
            background:
              "linear-gradient(160deg, rgba(15,23,42,0.75) 0%, rgba(10,15,30,0.85) 100%)",
            backdropFilter: "blur(24px) saturate(160%)",
            WebkitBackdropFilter: "blur(24px) saturate(160%)",

            // Glass edge + inner top highlight for 3-D depth
            border: "1px solid rgba(255, 255, 255, 0.08)",
            boxShadow:
              "0 16px 48px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)",

            overflow: "hidden",
          }}
        >
          <TableContainer
            sx={{
              borderRadius: "2px",
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.6), rgba(255,255,255,0.5))",
              overflow: "auto",
              backdropFilter: "blur(20px)",

              // 🔥 SCROLLBAR BASE
              "&::-webkit-scrollbar": {
                width: "6px",
                height: "8px", // default
              },

              // // 🔥 HORIZONTAL SCROLLBAR (IMPORTANT)
              "&::-webkit-scrollbar:horizontal": {
                height: "10px", // 👈 increase this
              },

              // // 🔥 VERTICAL SCROLLBAR
              "&::-webkit-scrollbar:vertical": {
                width: "6px",
              },

              // // TRACK
              "&::-webkit-scrollbar-track": {
                background: "rgba(255,255,255,0.05)",
                borderRadius: "10px",
              },

              // // THUMB
              "&::-webkit-scrollbar-thumb": {
                background:
                  "linear-gradient(135deg, rgba(99,102,241,0.6), rgba(139,92,246,0.6))",
                borderRadius: "10px",
              },

              "&::-webkit-scrollbar-thumb:hover": {
                background:
                  "linear-gradient(135deg, rgba(99,102,241,0.9), rgba(139,92,246,0.9))",
              },
              "&::-webkit-scrollbar-button": {
                display: "block",
                height: "8px",   // 👈 same as scrollbar height
                width: "5px",
                backgroundColor: "rgba(99,102,241,0.3)",
              }
            }}
          >

            <Table
              stickyHeader
              aria-label="sticky table"
              style={{ padding: 0, margin: 0, tableLayout: "fixed", width: "100%" }}
            >
              {/* colgroup forces body columns to respect the same widths as headers */}
              <colgroup>
                {Enable_Checkbox_Tag_Indicator && (
                  <col style={{ width: "32px", minWidth: "32px" }} />
                )}
                {ManageHeaderData.map((colId) =>
                  colId !== "SR_NO" ? (
                    <col
                      key={colId}
                      style={{
                        width: `${columnWidths[colId] ?? 100}px`,
                        minWidth: `${columnWidths[colId] ?? 100}px`,
                      }}
                    />
                  ) : null
                )}
              </colgroup>
              <TableHeaderFunc
                numSelected={selected.length}
                onSelectAllClick={handleSelectAllClick}
                onRequestSort={handleSort}
                order={order}
                orderBy={orderBy}
              />
              {inline_Filter_Indicator && (
                <TableHead //className={customStyle.SearchHead}
                >
                  {TableInlineFilterFunc()}
                </TableHead>
              )}
              <TableBody
                // sx={{ border: "1px solid red", padding: 0, margin: 0 }}
                sx={{
                  // GLASS CHANGE ✦ – removed debug red border; no visible border on body
                  padding: 0,
                  margin: 0,
                }}
              >
                <TableBodyCode />
                {tabTotal.length > 0 && (
                  <TableRow
                    hover
                    sx={{
                      transition: "all 0.2s ease",
                      cursor: "pointer",

                      "&:hover": {
                        background:
                          "linear-gradient(90deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))",
                        transform: "scale(1.002)",
                      },
                    }}
                  >
                    {ManageHeaderData.map((col, index) => {
                      const colMeta = headColumns.find((c) => c.id === col);

                      if (tabTotal.includes(col)) {
                        return (
                          <TableCell
                            colSpan={
                              ManageHeaderData.length +
                              (Enable_Checkbox_Tag_Indicator ? 1 : 0)
                            } // +1 if checkbox column is present
                            sx={{
                              textAlign: "right",
                              padding: "4px 8px",
                              fontWeight: "bold",
                              fontSize: "12px",
                              borderTop: "1px solid #ccc",
                            }}
                          >
                            {col
                              ? `Total ${colMeta.label}: ${tableData
                                .reduce(
                                  (acc, row) =>
                                    acc + (parseFloat(row[col]) || 0),
                                  0
                                )
                                .toFixed(2)}`
                              : 123}
                          </TableCell>
                        );
                      }
                    })}
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          {Enable_Rows_count_Indicator && tableData.length > 0 && (
            <Typography
              sx={{
                flex: "1 1 100%",
                display: "flex",
                justifyContent: "flex-end",
                padding: "0px 5px 0px 0px",
                fontSize: "14px",
                fontFamily: "system-ui",
              }}
              color="inherit"
              variant="subtitle1"
              component="div"
            >
              Rows : {tableData.length}
            </Typography>
          )}

          {tableData.length > 0 &&
            !Enable_Rows_count_Indicator &&
            Enable_Table_Pagination_Indicator ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
                // GLASS CHANGE ✦ – frosted footer separator
                background: "rgba(255, 255, 255, 0.03)",
                backdropFilter: "blur(10px)",
                borderTop: "1px solid rgba(255, 255, 255, 0.07)",
                padding: "0 8px",
              }}
            >
              {/* 🔹 LEFT SIDE */}
              <div style={{ display: "flex", alignItems: "center" }}>
                {(() => {
                  const selectedCount = currentPageVisibleRows.filter((row) =>
                    allPageSelected.includes(Number(row.SR_NO))
                  ).length;

                  return selectedCount > 0 ? (
                    <span
                      style={{ margin: "2px 0px 0px 15px", fontSize: "14px", color: "#94a3b8" }}
                    >
                      Selected : {selectedCount}
                    </span>
                  ) : null;
                })()}
              </div>

              {/* RIGHT SIDE */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "20px", //  spacing between items
                }}
              >
                {/* Total Selected */}
                {Enable_Checkbox_Tag_Indicator &&
                  (() => {
                    const selectedCount = filteredData.filter((row) =>
                      allPageSelected.includes(Number(row.SR_NO))
                    ).length;

                    return selectedCount > 0 ? (
                      <span
                        // style={{
                        //   fontSize: "14px",
                        //   fontFamily: "Arial, sans-serif",
                        //   lineHeight: "1",
                        // }}
                        style={{ margin: "2px 0px 0px 15px", fontSize: "14px", color: "#94a3b8" }}
                      >
                        Total Selected: {selectedCount}
                      </span>
                    ) : null;
                  })()}

                {/* Pagination */}
                <TablePagination
                  rowsPerPageOptions={[30]}
                  component="div"
                  count={filteredData.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  sx={{
                    "& .MuiToolbar-root": {
                      minHeight: "36px !important",
                      height: "36px !important",
                      padding: "0 !important",
                      overflow: "hidden",
                      alignItems: "center",
                    },
                    "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
                    {
                      fontSize: "14px",
                      lineHeight: "1",
                      margin: 0,
                    },
                    "& .MuiTablePagination-displayedRows, & .MuiTablePagination-actions": {
                      color: "#94a3b8",  // muted slate text for page count
                    },
                  }}
                />
              </div>
            </div>
          ) : null}

          {/* : null} */}
        </Paper>
      </Box>

      {/* DISPLAY ERROR IF ANY */}
      <div>
        <Dialog
          fullWidth={true}
          maxWidth="xs"
          open={openDialog}
          PaperComponent={PaperComponent}
          aria-labelledby="draggable-dialog-title"
          onClose={(event, reason) => {
            if (reason === "backdropClick") return;
            setDwnldStatus(true);
            setOpenDialog(false);
            setDialogData("");
          }}
          PaperProps={{
            sx: {
              // GLASS CHANGE ✦ – floating glass dialog card
              background:
                // "linear-gradient(135deg, rgba(100,158,50,0.92) 0%, rgba(10,15,30,0.96) 100%)",
                "linear-gradient(135deg, rgba(190,58,150,0.92) 0%, rgba(10,15,30,0.96) 100%)",
              backdropFilter: "blur(24px)",
              border: "1px solid rgba(255,255,255,0.10)",
              boxShadow:
                "0 24px 64px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)",
              borderRadius: "12px",
              color: "#e2e8f0",
            },
          }}
        >
          <DialogTitle
            sx={{ margin: "0px", padding: "15px 0px 0px 0px" }}
          ></DialogTitle>
          <DialogContent
            id="draggable-dialog-title"
            sx={{
              fontSize: "16px",
              userSelect: "text",
              padding: "0px 0px 0px 10px",
            }}
          >
            {dialogData}
          </DialogContent>
          <DialogActions>
            <Button
              sx={{
                backgroundColor: "#f0f0f0",
                fontSize: "12px",
                padding: "5px",
                fontFamily: "system-ui",
                width: "100px",
                marginLeft: "5px",
                marginTop: "2px",
                color: '#000',
              }}
              onClick={
                dwnldStatus
                  ? () => {
                    setOpenDialog(false);
                    setDialogData("");
                  }
                  : () => {
                    setDwnldStatus(true);
                    setOpenDialog(false);
                    setDialogData("");
                    generateExcel(tableData, tableName);
                  }
              }
              autoFocus
              variant="contained"
              startIcon={<DoneAllIcon />}
            >
              Ok
            </Button>
            {!dwnldStatus && (
              <Button
                sx={{
                  backgroundColor: "#ef4444",
                  width: "100px",
                  marginLeft: "5px",
                  marginTop: "2px",
                  fontSize: "12px",
                  padding: "5px",
                  fontFamily: "system-ui",
                }}
                startIcon={<CancelIcon />}
                variant="contained"
                onClick={() => {
                  setDwnldStatus(true);
                  setOpenDialog(false);
                  setDialogData("");
                }}
              >
                Cancel
              </Button>
            )}
          </DialogActions>
        </Dialog>
      </div>

      {/* MANAGE COLUMNS */}
      <div>
        <Dialog
          // fullWidth={true}
          maxWidth="xs"
          open={openDialogManage}
          PaperComponent={PaperComponent}
          aria-labelledby="draggable-dialog-title"
          onClose={(event, reason) => {
            if (reason === "backdropClick") return;
            setOpenDialogManage(false);
          }}
          // PaperProps={{
          //   sx: {
          //     // GLASS CHANGE ✦ – floating glass dialog card
          //     // background:
          //     //   "linear-gradient(135deg, rgba(120,158,150,0.92) 0%, rgba(10,15,30,0.96) 100%)",
          //     inset: 0,
          //     backgroundImage: "url('/backgrounds/bg-5.jpg')",
          //     backgroundSize: "cover",
          //     backgroundPosition: "center",
          //     filter: "blur(0px)",   // 🔥 blur effect
          //     transform: "scale(1.1)", // avoid edges
          //     // zIndex: -2,
          //     backdropFilter: "blur(24px)",
          //     border: "1px solid rgba(255,255,255,0.10)",
          //     boxShadow:
          //       "0 24px 64px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)",
          //     borderRadius: "12px",
          //     color: "#e2e8f0",
          //   },
          // }}
          PaperProps={{
            sx: {
              position: "relative",
              overflow: "hidden",
              borderRadius: "12px",

              // 🔥 GLASS BORDER + SHADOW
              // border: "1px solid rgba(255,255,255,0.1)",
              boxShadow:
                "0 24px 64px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)",

              color: "#e2e8f0",

              // 🔥 CONTENT ABOVE
              zIndex: 1,

              // 🔥 BLURRED BACKGROUND LAYER
              "&::before": {
                content: '""',
                position: "absolute",
                inset: 0,

                backgroundImage: "url('/backgrounds/bg-5.jpg')",
                backgroundSize: "cover",
                backgroundPosition: "center",

                filter: "blur(20px)", // ✅ blur ONLY bg
                transform: "scale(1.5)", // avoid edges

                zIndex: -1,
              },

            },
          }}
        >
          <DialogTitle
            sx={{
              fontSize: "18px",
              height: "25px",
              padding: "2px 0px 2px 12px",
              margin: "0px 0px 10px 0px",
              color: "#e2e8f0"
            }}
          >
            Manage Columns
          </DialogTitle>
          <DialogContent
            id="draggable-dialog-title"
            sx={{
              fontSize: "16px",
              userSelect: "text",
              padding: "0px 0px 0px 10px",
              height: "240px",
              margin: "0px 10px 0px 0px", color: "#cbd5e1"
            }}
          >
            {headerManage()}
          </DialogContent>
          <DialogActions
            sx={{ display: "flex", justifyContent: "space-between" }}
          >
            <Button
              sx={{
                backgroundColor: "#f0f0f0",
                fontSize: "12px",
                margin: "0px 5px 0px 0px",
                width: "125px", color: '#000'
              }}
              onClick={handleShowAllManageHeader}
              autoFocus
              variant="contained"
              startIcon={<AnimationIcon />}
            >
              Show All
            </Button>
            <Box>
              <Button
                sx={{
                  backgroundColor: "#f0f0f0",
                  fontSize: "12px",
                  margin: "0px 0px 0px 0px",
                  width: "100px", color: '#000'
                }}
                onClick={() => setOpenDialogManage(false)}
                autoFocus
                variant="contained"
                startIcon={<DoneAllIcon />}
              >
                Ok
              </Button>
            </Box>
          </DialogActions>
        </Dialog>
      </div>

      <div>
        <Popover
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
          anchorReference="anchorPosition"
          anchorPosition={
            anchorEl
              ? {
                top: anchorEl.top,
                left: anchorEl.left,
              }
              : undefined
          }
          transformOrigin={{
            vertical: "top",
            horizontal: "left",
          }}
          disableAutoFocus
          disableEnforceFocus
          PaperProps={{
            sx: {
              mt: 0.5,
              width: 120, // ✅ exact column width
              borderRadius: "7px",
              p: 1.2,
              background:
                "linear-gradient(135deg, rgba(255,248,240,0.85), rgba(255,255,255,0.75))",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(20px)",
              border: "1px solid rgba(0,0,0,0.06)",
              boxShadow:
                "0 12px 40px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1)",

              animation: "fadeSlide 0.18s ease",
              "@keyframes fadeSlide": {
                from: {
                  opacity: 0,
                  transform: "translateY(-8px) scale(0.96)",
                },
                to: {
                  opacity: 1,
                  transform: "translateY(0) scale(1)",
                },
              },
            },
          }}
        >
          <FilterPanel
            column={activeColumn}
            filters={filters}
            setFilters={setFilters}
            onClose={() => setAnchorEl(null)}
          />
        </Popover>
      </div>
    </>
  );
}
