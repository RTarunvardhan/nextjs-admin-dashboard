"use client";

import { useState, useMemo, useEffect, useRef } from "react";

import CustomTable from "../../../components/TableStructure/CustomTable";
import { serializedata } from "../../../components/TableStructure/serialize";
import { useLoader } from "../../../components/LoadingScreens/LoaderContext";
import PageLoader from "../../../components/LoadingScreens/FullScreenLoader";

// 🔹 Generate 100 rows
// const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

// const weightedRoles = [
//   ...Array(40).fill("Developer"),
//   ...Array(20).fill("Tester"),
//   ...Array(10).fill("Manager"),
//   ...Array(20).fill("Senior Developer"),
//   ...Array(10).fill("Junior Tester"),
// ];

// const weightedDepartments = [
//   ...Array(50).fill("IT"),
//   ...Array(30).fill("HR"),
//   ...Array(20).fill("Finance"),
// ];

// const rowsData = Array.from({ length: 100 }, (_, i) => ({
//   id: i + 1,
//   name: `User ${i + 1}`,
//   position: getRandom(weightedRoles),
//   department: getRandom(weightedDepartments),
//   salary: Math.floor(Math.random() * 50000) + 30000, // 💰
//   experience: Math.floor(Math.random() * 10) + 1, // 📈 years
//   gender: getRandom(["Male", "Female"]),
//   joinMonth: `M${Math.floor(Math.random() * 12) + 1}`, // 📅
// }));

// const rowsData = Array.from({ length: 100 }, (_, index) => ({
//   id: index + 1,
//   name: `User ${index + 1}`,
//   email: `user${index + 1}@example.com`,
//   position: ["Developer", "Tester", "Manager"][index % 3],
//   department: ["IT", "HR", "Finance"][index % 3],
// }));

// 🔥 RANDOM PICK
// const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

// const makeOption = (val) => ({
//   LABEL: val,
//   VALUE: val,
// });

// // 🔥 UNIQUE NAMES
// const firstNames = [
//   "Aarav", "Vivaan", "Aditya", "Arjun", "Reyansh", "Krishna", "Ishaan", "Shaurya",
//   "Ayaan", "Atharv", "Rohan", "Karan", "Rahul", "Siddharth", "Varun"
// ];

// const lastNames = [
//   "Sharma", "Verma", "Reddy", "Naidu", "Patel", "Gupta", "Mehta", "Iyer",
//   "Nair", "Kapoor", "Joshi", "Chauhan", "Yadav", "Mishra", "Das"
// ];

// // 🔥 UNIQUE NAME GENERATOR
// const generateUniqueNames = (count) => {
//   const set = new Set();

//   while (set.size < count) {
//     const name = `${getRandom(firstNames)} ${getRandom(lastNames)}`;
//     set.add(name);
//   }

//   return Array.from(set);
// };

// // 🔥 MONTHS
// const months = [
//   "January", "February", "March", "April", "May", "June",
//   "July", "August", "September", "October", "November", "December"
// ];

// // 🔥 ROLES (WEIGHTED)
// const roleOptions = [
//   "Developer","Tester","Manager","Senior Developer","Junior Tester","Tech Lead"
// ].map(makeOption);

// const deptOptions = [
//   ...Array(60).fill("IT"),
//   ...Array(10).fill("HR"),
//   ...Array(20).fill("Finance"),
//   ...Array(10).fill("Operations"),
//   ...Array(5).fill("Marketing"),
// ].map(makeOption);

// // 🔥 GENERATE UNIQUE NAMES
// const names = generateUniqueNames(100);

// // 🔥 MAIN DATA
// const rowsData = Array.from({ length: 100 }, (_, i) => ({
//   id: i + 1,

//   // 👤 BASIC
//   name: names[i],
//   email: `${names[i].toLowerCase().replace(" ", ".")}@company.com`,
//   phone: `9${Math.floor(100000000 + Math.random() * 900000000)}`,

//   // 💼 JOB
//   position: makeOption(getRandom(roleOptions)),
//   department: makeOption(getRandom(deptOptions)),
//   designationLevel: makeOption(getRandom(["L1", "L2", "L3", "L4"])),

//   // 💰 SALARY
//   salary: Math.floor(Math.random() * 50000) + 30000,
//   bonus: Math.floor(Math.random() * 10000),
//   hikePercent: Math.floor(Math.random() * 20),

//   // 📈 EXPERIENCE
//   experience: Math.floor(Math.random() * 10) + 1,
//   previousCompany: getRandom(["TCS", "Infosys", "Wipro", "Accenture", "Capgemini"]),

//   // 📅 TIME
//   joinMonth: getRandom(months),
//   joinYear: 2015 + Math.floor(Math.random() * 10),

//   // 👥 PERSONAL
//   gender: makeOption(getRandom(["Male", "Female"])),
//   age: 21 + Math.floor(Math.random() * 15),
//   maritalStatus: getRandom(["Single", "Married"]),

//   // 📍 LOCATION
//   city: getRandom(["Hyderabad", "Bangalore", "Chennai", "Pune", "Delhi"]),
//   state: getRandom(["Telangana", "Karnataka", "Tamil Nadu", "Maharashtra", "Delhi"]),

//   // 🧠 SKILLS
//   primarySkill: getRandom(["React", "Node", "Java", "Python", "QA"]),
//   secondarySkill: getRandom(["Redux", "SQL", "AWS", "Docker", "Jest"]),

//   // 📊 PERFORMANCE
//   rating: (Math.random() * 5).toFixed(1),
//   projects: Math.floor(Math.random() * 10),
//   leavesTaken: Math.floor(Math.random() * 20),

//   // 🏢 STATUS
//   employmentType: getRandom(["Full-Time", "Contract", "Intern"]),
//   status: getRandom(["Active", "Inactive"]),

//   // 🧾 EXTRA (to reach ~30 cols)
//   employeeCode: `EMP${1000 + i}`,
//   manager: getRandom(names),
//   shift: getRandom(["Day", "Night"]),
//   workMode: getRandom(["Remote", "Hybrid", "Office"]),
//   bloodGroup: getRandom(["A+", "B+", "O+", "AB+"]),

//   email: `${names[i].toLowerCase().replace(" ", ".")}@company.com`,
// }));

const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const makeOption = (val) => ({
  LABEL: val,
  VALUE: val,
});

// 🔥 NAMES
const firstNames = [
  "Aarav", "Vivaan", "Aditya", "Arjun", "Reyansh", "Krishna", "Ishaan", "Shaurya",
  "Ayaan", "Atharv", "Rohan", "Karan", "Rahul", "Siddharth", "Varun"
];

const lastNames = [
  "Sharma", "Verma", "Reddy", "Naidu", "Patel", "Gupta", "Mehta", "Iyer",
  "Nair", "Kapoor", "Joshi", "Chauhan", "Yadav", "Mishra", "Das"
];

// UNIQUE NAMES
const generateUniqueNames = (count) => {
  const set = new Set();
  while (set.size < count) {
    set.add(`${getRandom(firstNames)} ${getRandom(lastNames)}`);
  }
  return Array.from(set);
};

// MONTHS
const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

// OPTIONS (FOR DROPDOWN SAFE)
const roleOptions = [
  "Developer", "Tester", "Manager", "Senior Developer", "Junior Tester", "Tech Lead"
];

const deptOptions = [
  "IT", "HR", "Finance", "Marketing", "Operations"
];

const genderOptions = ["Male", "Female"];
const levelOptions = ["L1", "L2", "L3", "L4"];
const statusOptions = ["Active", "Inactive"];

// UNIQUE NAMES
const names = generateUniqueNames(100);

// MAIN DATA
const rowsData = Array.from({ length: 100 }, (_, i) => {
  const name = names[i];

  return {
    id: i + 1,

    // BASIC
    name,
    email: `${name.toLowerCase().replace(" ", ".")}@company.com`,
    phone: `9${Math.floor(100000000 + Math.random() * 900000000)}`,

    // JOB
    position: getRandom(roleOptions),
    department: getRandom(deptOptions),
    designationLevel: getRandom(levelOptions),

    // SALARY
    salary: Math.floor(Math.random() * 50000) + 30000,
    bonus: Math.floor(Math.random() * 10000),
    hikePercent: Math.floor(Math.random() * 20),

    // EXPERIENCE
    experience: Math.floor(Math.random() * 10) + 1,
    previousCompany: getRandom(["TCS", "Infosys", "Wipro", "Accenture", "Capgemini"]),

    // TIME
    joinMonth: getRandom(months),
    joinYear: 2015 + Math.floor(Math.random() * 10),

    // PERSONAL
    gender: getRandom(genderOptions),
    age: 21 + Math.floor(Math.random() * 15),
    maritalStatus: getRandom(["Single", "Married"]),

    // LOCATION
    city: getRandom(["Hyderabad", "Bangalore", "Chennai", "Pune", "Delhi"]),
    state: getRandom(["Telangana", "Karnataka", "Tamil Nadu", "Maharashtra", "Delhi"]),

    // SKILLS
    primarySkill: getRandom(["React", "Node", "Java", "Python", "QA"]),
    secondarySkill: getRandom(["Redux", "SQL", "AWS", "Docker", "Jest"]),

    // PERFORMANCE
    rating: (Math.random() * 5).toFixed(1),
    projects: Math.floor(Math.random() * 10),
    leavesTaken: Math.floor(Math.random() * 20),

    // STATUS
    employmentType: getRandom(["Full-Time", "Contract", "Intern"]),
    status: getRandom(statusOptions),

    // EXTRA (30+ cols)
    employeeCode: `EMP${1000 + i}`,
    manager: getRandom(names),
    shift: getRandom(["Day", "Night"]),
    workMode: getRandom(["Remote", "Hybrid", "Office"]),
    bloodGroup: getRandom(["A+", "B+", "O+", "AB+"]),

    // EXTRA 5 MORE
    education: getRandom(["B.Tech", "M.Tech", "MBA"]),
    certification: getRandom(["AWS", "Azure", "None"]),
    promotionLastYear: getRandom(["Yes", "No"]),
    attendance: `${Math.floor(Math.random() * 20) + 80}%`,
    performanceBand: getRandom(["A", "B", "C"]),
  };
});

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
    if (!screenLoading) return;

    const isReady =
      tableData.length > 0 &&
      headColumns.length > 0 &&
      currentPageVisibleRows.length > 0;

    if (isReady) {
      setScreenLoading(false);
    }
  }, [tableData, headColumns, currentPageVisibleRows, screenLoading]);

  //   useEffect(() => {
  //     setTimeout(() => {
  //       setScreenLoading(false);
  //     }, 3000);
  //   }, []);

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
          tableName={"Form Data"}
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
          Enable_CSVDownload_Indicator={true}
        />
      )}
    </>
  );
}
