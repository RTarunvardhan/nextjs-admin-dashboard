// 'use client';

// import { useState } from 'react';
// import { Box, Paper, TextField, Button, Typography } from '@mui/material';;

// export default function FormPage() {

//   const [formData, setFormData] = useState({
//     name: '',
//     email: '',
//     position: ''
//   });

//   const handleChange = (e) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value
//     });
//   };

//   const handleSubmit = () => {
//     console.log(formData);
//     alert('Submitted!');
//   };

//   return (
//     <Box
//       sx={{
//         height: '100%',
//         display: 'flex',
//         justifyContent: 'center',
//         alignItems: 'center',
//         backgroundColor: '#f5f5f5',
//       }}
//     >
//       <Paper
//         elevation={4}
//         sx={{
//           padding: 4,
//           width: '25%',
//           display: 'flex',
//           flexDirection: 'column',
//           gap: 3,
//         }}
//       >
//         <Typography variant="h5" textAlign="center">
//           Job Application
//         </Typography>

//         <TextField
//           label="name"
//           name="name"
//           fullWidth
//           onChange={handleChange}
//         />

//         <TextField
//           label="email"
//           name="email"
//           type="email"
//           fullWidth
//           onChange={handleChange}
//         />

//         <TextField
//           label="position"
//           name="position"
//           fullWidth
//           onChange={handleChange}
//         />

//         <Button
//           variant="contained"
//           fullWidth
//           onClick={handleSubmit}
//         >
//           Submit
//         </Button>
//       </Paper>
//     </Box>
//   );
// }

// "use client";

// import { useState } from "react";
// import {
//   Box,
//   Paper,
//   TextField,
//   Button,
//   Typography,
//   MenuItem,
//   FormControlLabel,
//   Checkbox,
// } from "@mui/material";
// import { useRouter } from "next/navigation";

// export default function FormPage() {
//   const router = useRouter();

//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     phone: "",
//     position: "",
//     department: "",
//     experience: "",
//     skills: {
//       react: false,
//       node: false,
//       testing: false,
//     },
//   });

//   // 🔹 Handle input
//   const handleChange = (e) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value,
//     });
//   };

//   // 🔹 Handle checkbox
//   const handleCheckbox = (e) => {
//     setFormData({
//       ...formData,
//       skills: {
//         ...formData.skills,
//         [e.target.name]: e.target.checked,
//       },
//     });
//   };

//   // 🔹 Submit
//   const handleSubmit = () => {
//     console.log("Form Data:", formData);

//     // 🔥 Navigate to dashboard
//     router.push("/Dashboard");
//   };

//   return (
//     <Box
//       sx={{
//         minHeight: "100vh",
//         display: "flex",
//         justifyContent: "center",
//         alignItems: "center",
//         px: 2,
//       }}
//     >
//       <Paper
//         sx={{
//           width: { xs: "100%", sm: "80%", md: "60%" },
//           p: 4,
//           borderRadius: 4,

//           // 🔥 GLASS EFFECT
//           background: "rgba(255,255,255,0.08)",
//           backdropFilter: "blur(16px)",
//           border: "1px solid rgba(255,255,255,0.1)",

//           color: "#fff",
//         }}
//       >
//         {/* TITLE */}
//         <Typography variant="h5" mb={3} textAlign="center">
//           Job Application
//         </Typography>

//         {/* FORM */}
//         <Box
//           sx={{
//             display: "flex",
//             flexWrap: "wrap",
//             gap: 2,
//           }}
//         >
//           {/* NAME */}
//           <TextField
//             label="Full Name"
//             name="name"
//             fullWidth
//             onChange={handleChange}
//             sx={{
//               flex: "1 1 45%",
//               input: { color: "#fff" },              // 🔥 typed text
//               label: { color: "#9ca3af" },           // label color
//               "& .MuiOutlinedInput-root": {
//                 "& fieldset": { borderColor: "rgba(255,255,255,0.2)" },
//                 "&:hover fieldset": { borderColor: "#6366f1" },
//                 "&.Mui-focused fieldset": { borderColor: "#8b5cf6" },
//               },
//             }}
//           />

//           {/* EMAIL */}
//           <TextField
//             label="Email"
//             name="email"
//             fullWidth
//             onChange={handleChange}
//             sx={{
//               flex: "1 1 45%",
//               input: { color: "#fff" },              // 🔥 typed text
//               label: { color: "#9ca3af" },           // label color
//               "& .MuiOutlinedInput-root": {
//                 "& fieldset": { borderColor: "rgba(255,255,255,0.2)" },
//                 "&:hover fieldset": { borderColor: "#6366f1" },
//                 "&.Mui-focused fieldset": { borderColor: "#8b5cf6" },
//               },
//             }}
//           />

//           {/* PHONE */}
//           <TextField
//             label="Phone"
//             name="phone"
//             fullWidth
//             onChange={handleChange}
//             sx={{
//               flex: "1 1 45%",
//               input: { color: "#fff" },              // 🔥 typed text
//               label: { color: "#9ca3af" },           // label color
//               "& .MuiOutlinedInput-root": {
//                 "& fieldset": { borderColor: "rgba(255,255,255,0.2)" },
//                 "&:hover fieldset": { borderColor: "#6366f1" },
//                 "&.Mui-focused fieldset": { borderColor: "#8b5cf6" },
//               },
//             }}
//           />

//           {/* POSITION */}
//           <TextField
//             select
//             label="Position"
//             name="position"
//             fullWidth
//             onChange={handleChange}
//             sx={{
//               flex: "1 1 45%",
//               input: { color: "#fff" },              // 🔥 typed text
//               label: { color: "#9ca3af" },           // label color
//               "& .MuiOutlinedInput-root": {
//                 "& fieldset": { borderColor: "rgba(255,255,255,0.2)" },
//                 "&:hover fieldset": { borderColor: "#6366f1" },
//                 "&.Mui-focused fieldset": { borderColor: "#8b5cf6" },
//               },
//             }}
//           >
//             <MenuItem value="Developer">Developer</MenuItem>
//             <MenuItem value="Tester">Tester</MenuItem>
//             <MenuItem value="Manager">Manager</MenuItem>
//           </TextField>

//           {/* DEPARTMENT */}
//           <TextField
//             select
//             label="Department"
//             name="department"
//             fullWidth
//             onChange={handleChange}
//             sx={{
//               flex: "1 1 45%",
//               input: { color: "#fff" },              // 🔥 typed text
//               label: { color: "#9ca3af" },           // label color
//               "& .MuiOutlinedInput-root": {
//                 "& fieldset": { borderColor: "rgba(255,255,255,0.2)" },
//                 "&:hover fieldset": { borderColor: "#6366f1" },
//                 "&.Mui-focused fieldset": { borderColor: "#8b5cf6" },
//               },
//             }}
//           >
//             <MenuItem value="IT">IT</MenuItem>
//             <MenuItem value="HR">HR</MenuItem>
//             <MenuItem value="Finance">Finance</MenuItem>
//           </TextField>

//           {/* EXPERIENCE */}
//           <TextField
//             select
//             label="Experience"
//             name="experience"
//             fullWidth
//             onChange={handleChange}
//             sx={{
//               flex: "1 1 45%",
//               input: { color: "#fff" },              // 🔥 typed text
//               label: { color: "#9ca3af" },           // label color
//               "& .MuiOutlinedInput-root": {
//                 "& fieldset": { borderColor: "rgba(255,255,255,0.2)" },
//                 "&:hover fieldset": { borderColor: "#6366f1" },
//                 "&.Mui-focused fieldset": { borderColor: "#8b5cf6" },
//               },
//             }}
//           >
//             <MenuItem value="0-2">0-2 Years</MenuItem>
//             <MenuItem value="3-5">3-5 Years</MenuItem>
//             <MenuItem value="6+">6+ Years</MenuItem>
//           </TextField>

//           {/* SKILLS */}
//           <Box sx={{ width: "100%", mt: 2 }}>
//             <Typography mb={1}>Skills</Typography>

//             <FormControlLabel
//               control={
//                 <Checkbox
//                   name="react"
//                   onChange={handleCheckbox}
//                 />
//               }
//               label="React"
//             />

//             <FormControlLabel
//               control={
//                 <Checkbox
//                   name="node"
//                   onChange={handleCheckbox}
//                 />
//               }
//               label="Node.js"
//             />

//             <FormControlLabel
//               control={
//                 <Checkbox
//                   name="testing"
//                   onChange={handleCheckbox}
//                 />
//               }
//               label="Testing"
//             />
//           </Box>

//           {/* SUBMIT */}
//           <Button
//             variant="contained"
//             fullWidth
//             onClick={handleSubmit}
//             sx={{
//               mt: 3,
//               py: 1.2,
//               borderRadius: 2,
//               background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
//               textTransform: "none",
//               fontWeight: "bold",
//             }}
//           >
//             Submit Application
//           </Button>
//         </Box>
//       </Paper>
//     </Box>
//   );
// }

// "use client";

// import { useState } from "react";
// import {
//   Box,
//   Paper,
//   TextField,
//   Button,
//   Typography,
//   MenuItem,
//   FormControlLabel,
//   Checkbox,
// } from "@mui/material";
// import { useRouter } from "next/navigation";

// export default function FormPage() {
//   const router = useRouter();

//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     phone: "",
//     position: "",
//     department: "",
//     experience: "",
//     skills: {
//       react: false,
//       node: false,
//       testing: false,
//     },
//   });

//   // 🔹 INPUT
//   const handleChange = (e) => {
//     setFormData({ ...formData, [e.target.name]: e.target.value });
//   };

//   // 🔹 CHECKBOX
//   const handleCheckbox = (e) => {
//     setFormData({
//       ...formData,
//       skills: {
//         ...formData.skills,
//         [e.target.name]: e.target.checked,
//       },
//     });
//   };

//   // 🔹 SUBMIT
//   const handleSubmit = () => {
//     console.log(formData);
//     router.push("/Dashboard");
//   };

//   return (
//     <Box
//       sx={{
//         minHeight: "100vh",
//         display: "flex",
//         justifyContent: "center",
//         alignItems: "center",

//         // 🔥 PREMIUM BACKGROUND
//         background:
//           "radial-gradient(circle at 20% 20%, #1e1b4b, #020617)",
//       }}
//     >
//       <Paper
//         sx={{
//           width: { xs: "95%", sm: "80%", md: "60%" },
//           p: 4,
//           borderRadius: 5,

//           // 🔥 GLASS + 3D EFFECT
//           background: "rgba(255,255,255,0.08)",
//           backdropFilter: "blur(20px)",
//           border: "1px solid rgba(255,255,255,0.15)",
//           boxShadow:
//             "0 20px 60px rgba(0,0,0,0.6), inset 0 1px 1px rgba(255,255,255,0.1)",

//           color: "#fff",
//         }}
//       >
//         {/* TITLE */}
//         <Typography
//           variant="h5"
//           textAlign="center"
//           mb={3}
//           sx={{ fontWeight: 600 }}
//         >
//           Job Application
//         </Typography>

//         {/* FORM */}
//         <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>

//           {/* INPUT STYLE */}
//           {[
//             { label: "Full Name", name: "name" },
//             { label: "Email", name: "email" },
//             { label: "Phone", name: "phone" },
//           ].map((field) => (
//             <TextField
//               key={field.name}
//               label={field.label}
//               name={field.name}
//               fullWidth
//               onChange={handleChange}
//               sx={inputStyle}
//             />
//           ))}

//           {/* POSITION */}
//           <TextField
//             select
//             label="Position"
//             name="position"
//             fullWidth
//             onChange={handleChange}
//             sx={inputStyle}
//           >
//             <MenuItem value="Developer">Developer</MenuItem>
//             <MenuItem value="Tester">Tester</MenuItem>
//             <MenuItem value="Manager">Manager</MenuItem>
//           </TextField>

//           {/* DEPARTMENT */}
//           <TextField
//             select
//             label="Department"
//             name="department"
//             fullWidth
//             onChange={handleChange}
//             sx={inputStyle}
//           >
//             <MenuItem value="IT">IT</MenuItem>
//             <MenuItem value="HR">HR</MenuItem>
//             <MenuItem value="Finance">Finance</MenuItem>
//           </TextField>

//           {/* EXPERIENCE */}
//           <TextField
//             select
//             label="Experience"
//             name="experience"
//             fullWidth
//             onChange={handleChange}
//             sx={inputStyle}
//           >
//             <MenuItem value="0-2">0-2 Years</MenuItem>
//             <MenuItem value="3-5">3-5 Years</MenuItem>
//             <MenuItem value="6+">6+ Years</MenuItem>
//           </TextField>

//           {/* SKILLS */}
//           <Box sx={{ width: "100%", mt: 2 }}>
//             <Typography sx={{ mb: 1, color: "#cbd5f5" }}>
//               Skills
//             </Typography>

//             {["react", "node", "testing"].map((skill) => (
//               <FormControlLabel
//                 key={skill}
//                 control={
//                   <Checkbox
//                     name={skill}
//                     onChange={handleCheckbox}
//                     sx={{
//                       color: "#6366f1",
//                       "&.Mui-checked": { color: "#8b5cf6" },
//                     }}
//                   />
//                 }
//                 label={skill.toUpperCase()}
//               />
//             ))}
//           </Box>

//           {/* SUBMIT */}
//           <Box sx={{ width: "100%", textAlign: "center", mt: 2 }}>
//             <Button
//               variant="contained"
//               onClick={handleSubmit}
//               sx={{
//                 px: 5,
//                 py: 1,
//                 borderRadius: 3,

//                 // 🔥 SMALLER PREMIUM BUTTON
//                 background:
//                   "linear-gradient(135deg,#6366f1,#8b5cf6)",

//                 fontWeight: 600,
//                 textTransform: "none",

//                 // 🔥 HOVER EFFECT
//                 "&:hover": {
//                   transform: "translateY(-2px)",
//                   boxShadow: "0 10px 25px rgba(99,102,241,0.6)",
//                 },
//               }}
//             >
//               Submit Application
//             </Button>
//           </Box>
//         </Box>
//       </Paper>
//     </Box>
//   );
// }

// /* 🔥 INPUT STYLE */
// const inputStyle = {
//   flex: "1 1 45%",

//   "& .MuiOutlinedInput-root": {
//     color: "#fff",
//     borderRadius: "12px",

//     // 🔥 REMOVE WHITE AUTOFILL BACKGROUND
//     "& input:-webkit-autofill": {
//       WebkitBoxShadow: "0 0 0 100px transparent inset !important",
//       WebkitTextFillColor: "#fff !important",
//       transition: "background-color 9999s ease-in-out 0s",
//     },

//     "& fieldset": {
//       borderColor: "rgba(255,255,255,0.2)",
//     },

//     "&:hover fieldset": {
//       borderColor: "#6366f1",
//     },

//     "&.Mui-focused fieldset": {
//       borderColor: "#8b5cf6",
//       boxShadow: "0 0 8px #8b5cf6",
//     },
//   },

//   "& .MuiInputLabel-root": {
//     color: "#aaa",
//   },

//   "& .MuiInputLabel-root.Mui-focused": {
//     color: "#8b5cf6",
//   },
// };

"use client";

import { useState } from "react";
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Stepper,
  Step,
  StepLabel,
} from "@mui/material";
import { useRouter } from "next/navigation";

const steps = ["Basic Info", "Job Details", "Skills"];

export default function FormPage() {
  const router = useRouter();

  const [activeStep, setActiveStep] = useState(0);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    position: "",
    department: "",
    experience: "",
    skills: {
      react: false,
      node: false,
      testing: false,
    },
  });

  // 🔹 INPUT CHANGE
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value || "",
    }));
  };

  // 🔹 CHECKBOX
  const handleCheckbox = (e) => {
    setFormData((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [e.target.name]: e.target.checked,
      },
    }));
  };

  const handleNext = () => setActiveStep((prev) => prev + 1);
  const handleBack = () => setActiveStep((prev) => prev - 1);

  const handleSubmit = () => {
    console.log("FINAL DATA:", formData);
    router.push("/Dashboard");
  };

  return (
    <Box sx={containerStyle}>
      <Paper sx={cardStyle}>
        <Typography variant="h5" textAlign="center" mb={3}>
          Job Application
        </Typography>

        {/* 🔥 STEPPER */}
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel sx={{ "& .MuiStepLabel-label": { color: "#fff" } }}>
                {label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>

        {/* 🔥 STEP 1 */}
        {activeStep === 0 && (
          <Box sx={row}>
            <TextField
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              fullWidth
              sx={inputStyle}
            />

            <TextField
              label="Email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              fullWidth
              sx={inputStyle}
            />

            <TextField
              label="Phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              fullWidth
              sx={inputStyle}
            />
          </Box>
        )}

        {/* 🔥 STEP 2 */}
        {activeStep === 1 && (
          <Box sx={row}>
            <TextField
              select
              label="Position"
              name="position"
              value={formData.position}
              onChange={handleChange}
              fullWidth
              sx={inputStyle}
            >
              <MenuItem value="Developer">Developer</MenuItem>
              <MenuItem value="Tester">Tester</MenuItem>
              <MenuItem value="Manager">Manager</MenuItem>
            </TextField>

            <TextField
              select
              label="Department"
              name="department"
              value={formData.department}
              onChange={handleChange}
              fullWidth
              sx={inputStyle}
            >
              <MenuItem value="IT">IT</MenuItem>
              <MenuItem value="HR">HR</MenuItem>
              <MenuItem value="Finance">Finance</MenuItem>
            </TextField>

            <TextField
              select
              label="Experience"
              name="experience"
              value={formData.experience}
              onChange={handleChange}
              fullWidth
              sx={inputStyle}
            >
              <MenuItem value="0-2">0-2</MenuItem>
              <MenuItem value="3-5">3-5</MenuItem>
              <MenuItem value="6+">6+</MenuItem>
            </TextField>
          </Box>
        )}

        {/* 🔥 STEP 3 */}
        {activeStep === 2 && (
          <Box>
            <Typography mb={2}>Skills</Typography>

            {["react", "node", "testing"].map((skill) => (
              <FormControlLabel
                key={skill}
                control={
                  <Checkbox
                    name={skill}
                    checked={formData.skills[skill]}
                    onChange={handleCheckbox}
                    sx={{
                      color: "#6366f1",
                      "&.Mui-checked": { color: "#8b5cf6" },
                    }}
                  />
                }
                label={skill.toUpperCase()}
              />
            ))}
          </Box>
        )}

        {/* 🔥 BUTTONS */}
        <Box sx={{ mt: 4, display: "flex", justifyContent: "space-between", }}>
          <Button variant="contained" disabled={activeStep === 0} onClick={handleBack} sx={btnStyle}>
            Back
          </Button>

          {activeStep === steps.length - 1 ? (
            <Button variant="contained" onClick={handleSubmit} sx={btnStyle}>
              Submit
            </Button>
          ) : (
            <Button variant="contained" onClick={handleNext} sx={btnStyle}>
              Next
            </Button>
          )}
        </Box>
      </Paper>
    </Box>
  );
}

/* 🔥 STYLES */

const containerStyle = {
  height: "100%",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  background: "radial-gradient(circle at top, #1e1b4b, #020617)",
};

const cardStyle = {
  width: { xs: "95%", md: "60%" },
  p: 4,
  borderRadius: 5,
  background: "rgba(255,255,255,0.08)",
  backdropFilter: "blur(20px)",
  border: "1px solid rgba(255,255,255,0.15)",
  color: "#fff",
};

const row = {
  display: "flex",
  flexWrap: "wrap",
  gap: 2,
};

const btnStyle = {
  px: 4,
  background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
  textTransform: "none",
};

const inputStyle = {
  flex: "1 1 45%",

  "& .MuiOutlinedInput-root": {
    color: "#fff",
    borderRadius: "12px",

    "& input": {
      color: "#fff !important",
      WebkitTextFillColor: "#fff !important", // 🔥 force white text
    },

    // 🔥 FULL AUTOFILL OVERRIDE (ALL STATES)
    "& input:-webkit-autofill, \
       & input:-webkit-autofill:hover, \
       & input:-webkit-autofill:focus, \
       & input:-webkit-autofill:active": {
      WebkitBoxShadow: "0 0 0 1000px transparent inset !important",
      WebkitTextFillColor: "#fff !important",
      caretColor: "#fff",
      borderRadius: "12px",
      transition: "background-color 9999s ease-in-out 0s",
    },

    "& fieldset": {
      borderColor: "rgba(255,255,255,0.2)",
    },

    "&:hover fieldset": {
      borderColor: "#6366f1",
    },

    "&.Mui-focused fieldset": {
      borderColor: "#8b5cf6",
      boxShadow: "0 0 8px #8b5cf6",
    },
  },

  "& .MuiInputLabel-root": {
    color: "#aaa",
  },

  "& .MuiInputLabel-root.Mui-focused": {
    color: "#8b5cf6",
  },
};