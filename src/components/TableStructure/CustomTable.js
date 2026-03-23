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
import React, { useEffect, useState, memo } from "react";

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
} from "@mui/icons-material";

// Third-Party Libraries
import DatePicker from "react-datepicker"; // Date Picker
import "react-datepicker/dist/react-datepicker.css";
import { BsFillEraserFill } from "react-icons/bs"; // React Icons
import Select from "react-select"; // Select Component

// Custom Utilities, Styled Components, and Styles
// import { generateExcel } from "./excelExport";
import { getComparator, stableSort, handleRequestSort } from "./sorting";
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
  setTableData = () => {}, // *Required* //

  // Stores the dataset for the current page (based on rowsPerPage)
  currentPageVisibleRows = [], // *Required* //
  setCurrentPageVisibleRows = () => {}, // *Required* //

  // Stores inline filter values as key-value pairs from user input
  inputInlineFilterValue = {}, // *Required* //
  setInputInlineFilterValue = () => {}, // *Required* //

  // Tracks the currently active page number
  page = 0, // *Required* //
  setPage = () => {}, // *Required* //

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
  setSelected = () => {},
  allPageSelected = [],
  setAllPageSelected = () => {},
  selectedRow = null, // Used to highlight the row
  setSelectedRow = () => {},
  isChanged = [],
  setIsChanged = () => {},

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
  setHighlightRows = () => {},
  handleToggle = () => {},
  handleCopy = () => {},
  handleView = () => {},
  handleEditRow = () => {},
  handleRowClick = () => {},
  handlePartialView = () => {},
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
    if (screenLoading) {
      const isReady =
        tableData.length > 0 &&
        headColumns.length > 0 &&
        currentPageRows.length > 0;
      setScreenLoading(!isReady);
    }
  }, [tableData, headColumns, currentPageRows]);

  /*
                     #########################################
                     ########## CHECKBOX SELECTION ###########
                     #########################################
 */
  // Handles single row selection/deselection based on its page number in the original dataset
  const handleClick = (event, sr_no) => {
    // Find Row Index ffrom entire tableData in table
    const rowIndex = tableData.findIndex((row) => row.SR_NO === sr_no);
    if (rowIndex === -1) return; // SR_NO not found

    // Calculate Page Number // example: 34 / 30 = 1.13 then Math.floor = 1
    const pageNumber = Math.floor(rowIndex / rowsPerPage);

    // Identifying the selected row is present in selected tableData or not, if it is present, then selecedIndex has value else -1
    const selectedIndexValue =
      selected.length && // Check the any checkbox selected tableData in array // example: selected = [{ 0:[3, 5, 10, 15], 1:[35, 50]}]
      Object.keys(selected[0]).length > 0 && // Check the any checkbox selected tableData in object// example: selected = { 0:[3, 5, 10, 15], 1:[35, 50]}
      Object.keys(selected[0]).includes(String(pageNumber)) // Check the any checkbox selected tableData present in page (1)// example: selected = {1:[35, 50]}
        ? selected[0][pageNumber].indexOf(sr_no)
        : -1;

    let newSelectedIndexValue = [];
    // New record selection
    if (selectedIndexValue === -1) {
      // Other pages exist but this page not yet
      if (
        selected.length &&
        Object.keys(selected[0]).length > 0 &&
        !Object.keys(selected[0]).includes(String(pageNumber))
      ) {
        newSelectedIndexValue = [{ ...selected[0], [pageNumber]: [sr_no] }];
      }
      // Page exists but row not selected
      else if (
        selected.length &&
        Object.keys(selected[0]).length > 0 &&
        Object.keys(selected[0]).includes(String(pageNumber))
      ) {
        newSelectedIndexValue = selected;
        newSelectedIndexValue[0][pageNumber].push(sr_no);
      }
      // Page does NOT exist yet
      else if (selected.length === 0 || Object.keys(selected[0]).length === 0) {
        const pageselected = { [pageNumber]: [sr_no] };
        newSelectedIndexValue.push(pageselected);
      }
    }
    // Deselection of row
    else {
      // Only one row in that page, removing the page entirely // example: [{ 1: [35] }] then [{}]
      if (selected[0][pageNumber].length === 1) {
        newSelectedIndexValue = selected.map((obj) => {
          if (obj.hasOwnProperty(String(pageNumber))) {
            const newObj = { ...obj };
            delete newObj[String(pageNumber)];
            return newObj;
          }
          return obj;
        });
      }
      // Multiple rows in page, removing only index value from that page list // example: [{ 1: [35, 37, 40] }] then [{ 1: [35, 37]}]
      else if (selected[0][pageNumber].length > 1) {
        selected.forEach((obj) => {
          if (obj.hasOwnProperty(pageNumber)) {
            const index = obj[pageNumber].indexOf(sr_no);
            obj[pageNumber].splice(index, 1);
          }
        });
        newSelectedIndexValue = selected;
      }
    }

    const combinedList = Object.values(newSelectedIndexValue[0]).flat(); // example: selected = [{ 0:[3, 5, 10, 15], 1:[35, 50]}] then [3, 5, 10, 15, 35, 50]
    setAllPageSelected(combinedList);
    setSelected(newSelectedIndexValue);
    if (highlightRows.length > 0) setHighlightRows([]); // ?
    return;
  };

  // Handles "Select All" / "Deselect All" for the currently visible page, mapping rows to their original page numbers
  const handleSelectAllClick = (event) => {
    // Clear any highlighted rows if present
    if (highlightRows.length > 0) setHighlightRows([]);

    // Copy the current selected state into a new object
    let newSelectedIndexValue = selected.length ? { ...selected[0] } : {};

    if (event.target.checked) {
      // CASE 1: "Select All" checkbox is checked

      // Loop through the rows currently displayed (can be filtered or unfiltered)
      currentPageVisibleRows.forEach((row) => {
        const originalIndex = tableData.findIndex((d) => d.SR_NO === row.SR_NO);

        if (originalIndex !== -1) {
          const pageNumber = Math.floor(originalIndex / rowsPerPage);
          // Ensure Page Entry Exists
          if (!newSelectedIndexValue[pageNumber]) {
            newSelectedIndexValue[pageNumber] = [];
          }
          // Add SR_NO If Not Already Added
          if (!newSelectedIndexValue[pageNumber].includes(row.SR_NO)) {
            newSelectedIndexValue[pageNumber].push(row.SR_NO);
          }
        }
      });
    } else {
      // CASE 2: "Select All" checkbox is unchecked

      // Loop through the current page's rows to remove them from selection
      currentPageVisibleRows.forEach((row) => {
        const originalIndex = tableData.findIndex((d) => d.SR_NO === row.SR_NO);

        if (originalIndex !== -1) {
          const pageNumber = Math.floor(originalIndex / rowsPerPage);
          // Remove Row From Page Selection
          if (newSelectedIndexValue[pageNumber]) {
            newSelectedIndexValue[pageNumber] = newSelectedIndexValue[
              pageNumber
            ].filter((sr) => sr !== row.SR_NO);
            // If Page Becomes Empty
            if (newSelectedIndexValue[pageNumber].length === 0) {
              delete newSelectedIndexValue[pageNumber];
            }
          }
        }
      });
    }

    // Update the state with the new selection object
    // Wrap it in an array because selected is structured as [ { pageNumber: [sr_no, ...] } ]
    setSelected([newSelectedIndexValue]);

    // Flatten all SR_NO values from all pages into one list for "all selected" tracking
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
    headColumns.map((row) => temp.push(row.id));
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
        {headColumns.map((col) => {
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
                      float: "left",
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

  function TableHeaderFunc(props) {
    const { onSelectAllClick, order, orderBy, onRequestSort } = props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
    const maxColumnsValues = createKeyLengthObject(currentPageVisibleRows);
    // currPageChecked: At least one row on the current page is selected
    // (used to determine indeterminate state of the checkbox)
    const currPageChecked = currentPageVisibleRows.filter((row) =>
      allPageSelected.includes(Number(row.SR_NO))
    ).length;

    // isAllSelected: All rows on the current page are selected
    // (used to determine if the checkbox should be fully checked)
    const isAllSelected =
      currentPageVisibleRows.length > 0 &&
      currentPageVisibleRows.every((row) =>
        allPageSelected.includes(Number(row.SR_NO))
      );

    return (
      <>
        <TableHead
          className={customStyle.TitleHead}
          sx={{ margin: "0", padding: "0" }}
        >
          <TableRow
            className={customStyle.TitleRow}
            sx={{ margin: "0", padding: "0" }}
          >
            {Enable_Checkbox_Tag_Indicator && ( // Remove Checkbox
              <StyledTableCell
                size="small"
                style={{
                  whiteSpace: "nowrap",
                  padding: "0px",
                  margin: "0px",
                }}
              >
                <Checkbox
                  color="primary"
                  size="small"
                  disabled={RmvChkBox || currentPageVisibleRows.length === 0}
                  indeterminate={
                    currPageChecked > 0 &&
                    currPageChecked < currentPageVisibleRows.length
                  }
                  checked={isAllSelected}
                  onChange={onSelectAllClick}
                  inputProps={{
                    "aria-label": "select all tableData",
                  }}
                  style={{ color: "#fff", padding: "3px" }}
                />
              </StyledTableCell>
            )}
            {headColumns.map((column) => {
              let inputWidth = headColumns
                .filter((obj) => obj?.id === column.id)
                .map((obj) => obj?.width);
              inputWidth =
                inputWidth.length === 1
                  ? inputWidth[0]
                  : `${
                      calculateWidth(
                        maxColumnsValues[column.id].toString(),
                        column.id
                      ) + 5
                    }px`;
              return (
                ManageHeaderData.includes(column.id) && (
                  <StyledTableCell
                    key={column.id}
                    size="small"
                    sortDirection={orderBy === column.id ? order : false}
                    style={{
                      whiteSpace: "nowrap",
                      padding: "0px",
                      margin: "0px",
                      paddingLeft: "3px",
                    }}
                  >
                    <TableSortLabel
                      active={orderBy === column.id}
                      direction={orderBy === column.id ? order : "asc"}
                      onClick={createSortHandler(column)}
                      sx={{
                        padding: "0px",
                        margin: "0px",
                        "&.MuiTableSortLabel-root": {
                          color: "white",
                          fontSize: "0.775rem",
                        },
                        "&.MuiTableSortLabel-root:hover": { color: "#fff" },
                        "&.Mui-active": { color: "#fff" },
                        "& .MuiTableSortLabel-icon": {
                          color: "#fff !important",
                        },
                        ...(maxColumnsValues[column.id] !== undefined &&
                          maxColumnsValues[column.id].toString().length > 0 && {
                            maxWidth: inputWidth,
                          }),
                      }}
                    >
                      {column.label}
                      {orderBy === column ? (
                        <Box component="span" sx={visuallyHidden}>
                          {order === "desc"
                            ? "sorted descending"
                            : "sorted ascending"}
                        </Box>
                      ) : null}
                    </TableSortLabel>
                  </StyledTableCell>
                )
              );
            })}
          </TableRow>
        </TableHead>
      </>
    );
  }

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

  const TableInlineFilterFunc = () => {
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
      <TableRow sx={{ bgcolor: "white" }}>
        {Enable_Checkbox_Tag_Indicator && ( // Remove Reset icon
          <TableCell
            sx={{
              padding: "0px",
              width: "10px",
              margin: "0px",
              borderRight: "1px solid #ccc",
            }}
            onClick={(event) => {
              event.stopPropagation();
              event.preventDefault();
            }}
          >
            <IconButton
              small="small"
              sx={{ padding: "0px" }}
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
                    ? `${option.LABEL} - ${
                        option.DESC.length > 10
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
                  fontSize: 12,
                  marginTop: "2px",
                  padding: "0px",
                  height: "20px",
                  textAlign: "left",
                },
              }}
              inputProps={{
                sx: {
                  fontSize: 12,
                  padding: "0px 0px 0px 3px",
                  height: "20px",
                  textAlign: "left",
                  "&::placeholder": { textAlign: "left", padding: "0px" },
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
                paddingLeft: "3px",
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

  const TableBodyCode = () => {
    const editableRowIds =
      selected?.length && Object.keys(selected[0])?.length > 0
        ? selected.flatMap((obj) => Object.values(obj)).flat()
        : [];

    const getRowBackgroundColor = (row, rowIndex) => {
      const tsfErr = row?.ERROR_MESSAGE?.length > 0 ?? false;
      const highlight = highlightRows.includes(row.SR_NO);

      if (tsfErr) return selectedRow === row.SR_NO ? "#FF6666" : "#FF9999";
      if (selectedRow === row.SR_NO) return "#CDF0FF";
      if (highlight) return "#FFF2B2";
      return rowIndex % 2 === 0 ? "#F2F2F2" : "#DCDCDC";
    };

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

    return (
      <>
        {currentPageVisibleRows.length > 0 &&
          stableSort(currentPageVisibleRows, getComparator(order, orderBy)).map(
            (row, rowIndex) => {
              const isSelected = (sr_no) => {
                const rowIndex = tableData.findIndex(
                  (row) => row.SR_NO === sr_no
                );
                if (rowIndex === -1) return; // SR_NO not found

                const pageNumber = Math.floor(rowIndex / rowsPerPage);
                return (
                  selected.length &&
                  Object.keys(selected[0]).length > 0 &&
                  Object.keys(selected[0]).includes(String(pageNumber)) &&
                  selected[0][pageNumber].indexOf(sr_no) !== -1
                );
              };
              //const isSelected = (name) => (selected.length && Object.keys(selected[0]).length > 0 && Object.keys(selected[0]).includes(String(page))) ? selected[0][page].indexOf(name) !== -1 : false;

              const isItemSelected = isSelected(row.SR_NO);
              const labelId = `enhanced-table-checkbox-${rowIndex}`;
              const isEditable = editableRowIds.includes(row.SR_NO);

              return (
                <TableRow
                  key={row.SR_NO}
                  onClick={() => rowClick(row)}
                  onDoubleClick={() => handleView && handleView(row)}
                  style={{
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
                          handleClick(event, row?.SR_NO);
                          setSelectedRows({ page: row?.SR_NO });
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
                    const descripArray = [
                      "_desc",
                      "description",
                      "error_message",
                      "name",
                    ]; //VALIDATION
                    if (pageName === "Allocation Summary")
                      descripArray.push("validation");
                    const isIconDesc =
                      (descripArray.some((sub) => keyLower.includes(sub)) ||
                        key in descField) &&
                      cellValue?.length > 0;

                    const isEditDate =
                      ["EISD"].includes(col) &&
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

                    const selectedValue = options.find(
                      (obj) =>
                        obj.CODE === row[col] ||
                        (col === "TRN_TYPE" &&
                          obj.LABEL?.toUpperCase() ===
                            row?.TRN_NAME?.toUpperCase()) ||
                        obj.LABEL === row[col]
                    );
                    const istoggCols =
                      toggleColumns.includes(col) ||
                      editableRowIds.includes(row.SR_NO);

                    const maxColumnsValues = createKeyLengthObject(
                      currentPageVisibleRows
                    );
                    const EditableCell = memo(
                      ({ value, onChange, rowId, col }) => {
                        return (
                          <TextField
                            name={col}
                            tableData-row={rowId}
                            value={value ?? ""}
                            onChange={(e) => onChange(e, col, rowId)}
                            autoComplete="off"
                            InputProps={{
                              style: { fontSize: 12, height: "22px" },
                            }}
                            inputProps={{
                              maxLength: 20,
                              style: {
                                backgroundColor: "#fff",
                                padding: "0px 0px 0px 5px",
                                height: "22px",
                                textAlign: "left",
                              },
                            }}
                            sx={{ width: "100%" }}
                          />
                        );
                      }
                    );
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
                                      backgroundColor: "white",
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
                                backgroundColor: "white",
                                padding: "1px 3px",
                                height: "21px",
                                minHeight: "19px",
                                lineHeight: "19px",
                                border: "1px solid lightgray",
                                borderRadius: "3px",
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
                                  ? `${option.LABEL} - ${
                                      option.DESC.length > 10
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
                        <StyledTableCellBody
                          key={index}
                          align="right"
                          sx={{
                            padding: "0px 0px 0px 3px",
                            textAlign: "left",
                            fontSize: "12px",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            maxWidth: "100px",
                            borderRight: "1px solid #ccc",
                          }}
                        >
                          <Box display="flex" justifyContent="space-between">
                            <InputLabel
                              sx={{
                                paddingTop: "3px",
                                fontSize: "12px",
                                color: "rgb(10, 10, 10)",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {cellValue}
                            </InputLabel>
                            <Button
                              sx={{
                                color: "CadetBlue",
                                padding: 0,
                                "&:hover": { backgroundColor: "transparent" },
                              }}
                              size="small"
                              onClick={() => {
                                const descText =
                                  key in descField
                                    ? `${row[col]}-${row[descField[key]]}`
                                    : String(row[key]);
                                setOpenDialog(true);
                                setDialogData(descText);
                              }}
                              startIcon={<InfoIcon style={{ fontSize: 16 }} />}
                            />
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
                  sx={{ backgroundColor: i % 2 === 0 ? "#F2F2F2" : "#DCDCDC" }}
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
                    background: "#bc8f8f",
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
  };

  // Main return block
  return (
    <>
      <PageLoader open={screenLoading} />

      <Box
        component="fieldset"
        display="inline-block"
        sx={{
          backgroundColor: "",
          padding: "0px 0px 0px 0px",
          borderRadius: 1,
          boxShadow: 2,
          border: "0",
          borderBottom: 3,
          backgroundColor: "",
          width: isScreenBigger ? cWidth : sWidth,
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

            {Enable_InputSearch_Indicator && (
              <div
                style={{
                  flex: "0",
                  backgroundColor: isSHovered ? "#f5f5f5" : "white",
                  borderRadius: "20%",
                  padding: "0px 8px 0px 8px",
                  marginRight: "2px",
                  height: "30px",
                  minHeight: "30px",
                  //border:"1px solid red"
                }}
                title="Search"
                onMouseEnter={() => {
                  setIsHovered(true);
                }}
                onMouseLeave={() => {
                  setIsHovered(false);
                }}
                onClick={handleToggle}
              >
                <ManageSearchIcon
                  variant="contained"
                  style={{
                    backgroundColor: isSHovered ? "#f5f5f5" : "white",
                    //border:"1px solid blue",
                    marginTop: "2px",
                  }}
                  title="Search"
                />
              </div>
            )}
            {tableName.length > 0 && Enable_CSVDownload_Indicator && (
              <div
                title="Download"
                style={{
                  flex: "0",
                  borderRadius: "20%",
                  padding: "0px 0px 0px 5px",
                  margin: "2px",
                  height: "30px",
                  minHeight: "30px",
                  display: "flex",
                  alignItems: "center",
                }}
                onClick={(e) => {
                  setDwnldStatus(false);
                  setOpenDialog(true);
                  setDialogData(
                    `Do you want to download the '${tableName}' report?`
                  );
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#f5f5f5";
                  e.currentTarget.style.boxShadow =
                    "0px 4px 8px rgba(0, 0, 0, 0.2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "white";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <DownloadIcon
                  fontSize="small"
                  style={{ color: "DodgerBlue", marginTop: "3px" }}
                />
              </div>
            )}
            {Enable_ManageColumns_Indicator && (
              <div
                title="Manage Columns"
                onMouseEnter={handleSEnter1}
                onMouseLeave={handleSLeave1}
                style={{
                  flex: "0",
                  backgroundColor: isSHovered1 ? "#f5f5f5" : "white",
                  borderRadius: "20%",
                  padding: "0px 8px",
                  margin: "2px",
                  height: "30px",
                  minHeight: "30px",
                  display: "flex",
                  alignItems: "center", // Centers the icon vertically
                }}
              >
                <ViewColumnIcon
                  style={{
                    padding: "0px",
                    backgroundColor: isSHovered1 ? "#f5f5f5" : "white",
                    color: "DodgerBlue",
                    cursor: "pointer",
                  }}
                  onClick={handleOpenDialogManageHeader}
                  title="Manage Columns"
                />
              </div>
            )}
          </div>
        </div>

        <Paper
          sx={{
            width: isScreenBigger ? cWidth : spWidth, // minWidth: '320px', background:'yellowgreen',
            minWidth: "300px",
            margin: "0px 0px 0px 0px",
            padding: "1px 5px 5px 5px",
            borderRadius: 0,
            boxShadow: 0,
            border: "0",
          }}
        >
          <TableContainer
            sx={{
              maxHeight: isScreenBigger
                ? largeScreenSizeHeight
                : smallScreenSizeHeight, //background:'red',
              borderRadius: "7px",
              padding: 0,
              margin: 0,
              width: "100%",
              paddingTop: "0px",
            }}
            component={Paper}
          >
            <Table
              stickyHeader
              aria-label="sticky table"
              style={{ padding: 0, margin: 0, width: "100%" }}
            >
              <TableHeaderFunc
                className={customStyle.TitleHead}
                numSelected={selected.length}
                onSelectAllClick={handleSelectAllClick}
                onRequestSort={handleSort}
                order={order}
                orderBy={orderBy}
              />
              {inline_Filter_Indicator && (
                <TableHead className={customStyle.SearchHead}>
                  {TableInlineFilterFunc()}
                </TableHead>
              )}
              <TableBody
                sx={{ border: "1px solid red", padding: 0, margin: 0 }}
              >
                <TableBodyCode />
                {tabTotal.length > 0 && (
                  <TableRow
                    sx={{
                      position: "sticky",
                      bottom: 0,
                      backgroundColor: "#f5f5f5",
                      zIndex: 2,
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
                alignItems: "center", //  FIX
                justifyContent: "space-between",
                width: "100%",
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
                      style={{
                        marginLeft: "15px",
                        fontSize: "14px",
                        fontFamily: "Arial, sans-serif",
                      }}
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
                        style={{
                          fontSize: "14px",
                          fontFamily: "Arial, sans-serif",
                          lineHeight: "1",
                        }}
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
                backgroundColor: "",
                fontSize: "12px",
                padding: "5px",
                fontFamily: "system-ui",
                width: "100px",
                marginLeft: "5px",
                marginTop: "2px",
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
                  backgroundColor: "maroon",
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
        >
          <DialogTitle
            sx={{
              fontSize: "18px",
              height: "25px",
              padding: "2px 0px 2px 12px",
              margin: "0px 0px 0px 0px",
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
              margin: "0px 10px 0px 0px",
            }}
          >
            {headerManage()}
          </DialogContent>
          <DialogActions
            sx={{ display: "flex", justifyContent: "space-between" }}
          >
            <Button
              sx={{
                backgroundColor: "",
                fontSize: "12px",
                margin: "0px 5px 0px 0px",
                width: "125px",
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
                  backgroundColor: "",
                  fontSize: "12px",
                  margin: "0px 0px 0px 0px",
                  width: "100px",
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
    </>
  );
}
