import { styled } from "@mui/material/styles";
import { Box } from "@mui/system";

export const FoodDetailModalStyle = styled(Box)(({ theme, foodmodal }) => ({
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  maxWidth: foodmodal ? "380px" : "800px",
  maxHeight: "100%",
  minHeight: foodmodal ? "320px" : "auto",
  width: "100%",
  transition: "max-width 0.25s ease, min-height 0.25s ease",
  padding: "0%",
  [theme.breakpoints.up("md")]: {
    padding: "1%",
  },
  borderRadius: "10px",
  boxShadow: 24,
  border: "none",

  color: `${theme.palette.mode === "dark" && "#fff"}`,
  [theme.breakpoints.down("md")]: {
    width: "85%",
  },
  // [theme.breakpoints.down('sm')]: {
  //     width: '70%',
  // },
  [theme.breakpoints.down("sm")]: {
    width: "85%",
    overflowY: "auto",
    top: "70px",
    transform: "translateX(-50%)",
  },
}));
