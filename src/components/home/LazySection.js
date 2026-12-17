import { Box } from "@mui/system";
import { useInView } from "react-intersection-observer";
import SliderShimmer from "./SliderShimmer";

// Defers mounting (and therefore fetching) a section until it's about to
// enter the viewport. `triggerOnce` means once it has been seen, it stays
// mounted forever after — scrolling away and back does NOT remount/refetch
// it, the already-fetched section just renders normally from then on.
const LazySection = ({
  children,
  skeleton = <SliderShimmer />,
  rootMargin = "300px 0px",
}) => {
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin });

  if (inView) return children;

  // If a caller passes `skeleton={null}` (no placeholder wanted), this div
  // would otherwise still take up space while not in view — collapse it so
  // `<S>`'s "no gap when empty" contract still holds.
  return (
    <Box ref={ref} sx={{ "&:empty": { display: "none" } }}>
      {skeleton}
    </Box>
  );
};

export default LazySection;
