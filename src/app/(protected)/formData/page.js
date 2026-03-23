"use client";

import { useState, useMemo, useEffect, useRef } from "react";

import CustomTable from "../../../components/TableStructure/CustomTable";
import { serializedata } from "../../../components/TableStructure/serialize";
import { useLoader } from "../../../components/LoadingScreens/LoaderContext";
import PageLoader from "../../../components/LoadingScreens/FullScreenLoader";

// 🔹 Generate 100 rows
const rowsData = Array.from({ length: 100 }, (_, index) => ({
  id: index + 1,
  name: `User ${index + 1}`,
  email: `user${index + 1}@example.com`,
  position: ["Developer", "Tester", "Manager"][index % 3],
  department: ["IT", "HR", "Finance"][index % 3],
}));

export default function FormDataPage() {
  const [page, setPage] = useState(0);
  const [rowsPerPage] = useState(30);

  const [selected, setSelected] = useState([{}]);
  const [allPageSelected, setAllPageSelected] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);

  const [orderBy, setOrderBy] = useState("id");
  const [order, setOrder] = useState("asc");
  const [filter, setFilter] = useState("");
  const hasRendered = useRef(true);

  const [freezeTable, setFreezeTable] = useState(false);
  const [headColumns, setHeadColumns] = useState([]);
  const [hideHeaderColumns, setHideHeaderColumns] = useState(["SR_NO"]);
  const [tableData, setTableData] = useState(rowsData);
  const [currentPageVisibleRows, setCurrentPageVisibleRows] = useState([]);
  const [inputInlineFilterValue, setInputInlineFilterValue] = useState({});

  const [screenLoading, setScreenLoading] = useState(true);

  useEffect(() => {
    if (rowsData.length > 0) {
      const columns = Object.keys(rowsData[0]).map((key) => ({
        id: key,
        label: key.charAt(0).toUpperCase() + key.slice(1),
      }));

      setHeadColumns(columns);
    }
  }, []);

  useEffect(() => {
    if (rowsData.length > 0) {
      const data = serializedata(rowsData);
      const pageData = data
        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
        .filter((row) => row !== undefined);
      setTableData(data);
      setCurrentPageVisibleRows(pageData);
    }
    hasRendered.current = false;
  }, []);

  // Screen Loading

    useEffect(() => {
      const isReady =
        tableData.length > 0 &&
        headColumns.length > 0 &&
        currentPageVisibleRows.length > 0;

      setScreenLoading(!isReady);
    }, [tableData, headColumns, currentPageVisibleRows]);

  //   useEffect(() => {
  //     setTimeout(() => {
  //       setScreenLoading(false);
  //     }, 3000);
  //   }, []);

  console.log("screenLoading: ", screenLoading);

  // 🔹 Filtering
  const filteredRows = useMemo(() => {
    return rowsData.filter((row) =>
      row.name.toLowerCase().includes(filter.toLowerCase())
    );
  }, [filter]);

  // 🔹 Sorting
  const sortedRows = useMemo(() => {
    return [...filteredRows].sort((a, b) => {
      if (order === "asc") {
        return a[orderBy] > b[orderBy] ? 1 : -1;
      } else {
        return a[orderBy] < b[orderBy] ? 1 : -1;
      }
    });
  }, [filteredRows, order, orderBy]);

  // 🔹 Pagination (30 rows fixed)
  const paginatedRows = useMemo(() => {
    const start = page * rowsPerPage;
    return sortedRows.slice(start, start + rowsPerPage);
  }, [sortedRows, page, rowsPerPage]);

  // 🔹 Handle sorting
  const handleSort = (column) => {
    const isAsc = orderBy === column && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(column);
  };

  // 🔹 Handle checkbox
  const handleSelect = (id) => {
    setSelected((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleSelectAll = () => {
    const newSelected = {};
    paginatedRows.forEach((row) => {
      newSelected[row.id] = true;
    });
    setSelected(newSelected);
  };

  const handleCopy = (name, rows, values) => {
    console.log("handleCopy: ", name, rows, values);
  };

  return (
    <>
      {/* <Paper sx={{ height: "100%", p: 2 }}>
        <Box mb={2}>
          <TextField
            label="Filter by Name"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </Box>

        <TableContainer sx={{ maxHeight: 500 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>
                  <Checkbox onChange={handleSelectAll} />
                </TableCell>

                {["id", "name", "email", "position", "department"].map(
                  (col) => (
                    <TableCell key={col}>
                      <TableSortLabel
                        active={orderBy === col}
                        direction={orderBy === col ? order : "asc"}
                        onClick={() => handleSort(col)}
                      >
                        {col.toUpperCase()}
                      </TableSortLabel>
                    </TableCell>
                  )
                )}
              </TableRow>
            </TableHead>

            <TableBody>
              {paginatedRows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <Checkbox
                      checked={!!selected[row.id]}
                      onChange={() => handleSelect(row.id)}
                    />
                  </TableCell>

                  <TableCell>{row.id}</TableCell>
                  <TableCell>{row.name}</TableCell>
                  <TableCell>{row.email}</TableCell>
                  <TableCell>{row.position}</TableCell>
                  <TableCell>{row.department}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={sortedRows.length}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={30}
          rowsPerPageOptions={[30]}
        />
      </Paper> */}
      <PageLoader open={screenLoading} />

      {!screenLoading && (
        <CustomTable
          pageName="fromData"
          reportName={"Form Data"}
          freeze={freezeTable}
          headColumns={headColumns}
          hideHeaderColumns={hideHeaderColumns}
          tableData={tableData}
          setTableData={setTableData}
          currentPageVisibleRows={currentPageVisibleRows}
          setCurrentPageVisibleRows={setCurrentPageVisibleRows}
          inputInlineFilterValue={inputInlineFilterValue}
          setInputInlineFilterValue={setInputInlineFilterValue}
          page={page}
          setPage={setPage}
          rowsPerPage={rowsPerPage}
          selected={selected}
          setSelected={setSelected}
          allPageSelected={allPageSelected}
          setAllPageSelected={setAllPageSelected}
          selectedRow={selectedRow}
          setSelectedRow={setSelectedRow}
          handleCopy={handleCopy}
        />
      )}
    </>
  );
}
