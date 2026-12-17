import { alpha, Avatar, Box, Stack, Typography, useTheme } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { getDateFormat } from "utils/CustomFunctions";
import useGetProductReviews from "../../api-manage/hooks/react-query/product-details/useProductReviews";

const COMMENT_PREVIEW = 220;

const parseAttachments = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const Thumbs = ({ items, radius = "6px", gap = 1 }) => {
  if (!items?.length) return null;
  return (
    <Stack direction="row" spacing={gap} flexWrap="wrap" useFlexGap>
      {items.slice(0, 4).map((src, idx) => (
        <Box
          key={idx}
          sx={{
            width: 40,
            height: 40,
            borderRadius: radius,
            overflow: "hidden",
            boxSizing: "border-box",
            border: (theme) => `1px solid ${theme.palette.customColor.tagBg}`,
          }}
        >
          <Box
            component="img"
            src={src}
            alt={`attachment-${idx}`}
            sx={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </Box>
      ))}
    </Stack>
  );
};

const ReviewItem = ({ review, storename }) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const [showFull, setShowFull] = useState(false);
  const [showReply, setShowReply] = useState(false);

  const customerName =
    review?.customer_name ||
    [review?.customer?.f_name, review?.customer?.l_name]
      .filter(Boolean)
      .join(" ")
      .trim();

  const comment = review?.comment ?? "";
  const isLong = comment.length > COMMENT_PREVIEW;
  const displayed =
    showFull || !isLong ? comment : comment.slice(0, COMMENT_PREVIEW).trimEnd();

  const attachments = parseAttachments(review?.attachment);
  const replyAttachments = parseAttachments(review?.reply_attachment);

  const dateSx = {
    fontSize: "12px",
    fontWeight: 600,
    lineHeight: 1.2,
    letterSpacing: "-0.02em",
    textAlign: "right",
    color: theme.palette.customColor.ratingCount,
    flexShrink: 0,
  };

  const bodySx = {
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: 1.3,
    color: theme.palette.customColor.textSecondary,
  };

  const toggleReply = () => setShowReply((v) => !v);

  return (
    <Stack>
      <Stack spacing={1}>
        <Stack direction="row" alignItems="flex-start" spacing={1.25}>
          <Stack
            direction="row"
            spacing={1}
            alignItems="flex-start"
            flexGrow={1}
            minWidth={0}
          >
            <Avatar
              src={review?.customer_image}
              alt={customerName}
              sx={{
                width: 36,
                height: 36,
                flexShrink: 0,
                boxSizing: "border-box",
                backgroundColor: theme.palette.background.paper,
                border: `1px solid ${theme.palette.customColor.tagBg}`,
              }}
            />
            <Stack spacing="3px" minWidth={0}>
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: "14px",
                  lineHeight: 1.1,
                  letterSpacing: "-0.03em",
                  textTransform: "capitalize",
                  color: theme.palette.neutral[1050],
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {customerName}
              </Typography>
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <i
                  className="fi fi-sr-star"
                  style={{
                    color: theme.palette.customColor.ratingStar,
                    fontSize: "14px",
                    display: "flex",
                    lineHeight: 1,
                  }}
                />
                <Typography
                  sx={{
                    fontSize: "14px",
                    fontWeight: 500,
                    lineHeight: 1.1,
                    letterSpacing: "-0.03em",
                    color: theme.palette.customColor.textSecondary,
                  }}
                >
                  {Number(review?.rating)?.toFixed?.(1) ?? review?.rating}
                </Typography>
              </Stack>
            </Stack>
          </Stack>
          <Typography sx={dateSx}>
            {getDateFormat(review?.created_at || review?.updated_at)}
          </Typography>
        </Stack>

        {comment && (
          <Typography sx={{ ...bodySx, whiteSpace: "pre-wrap" }}>
            {displayed}
            {isLong && (
              <>
                {!showFull && "… "}
                <Box
                  component="span"
                  role="button"
                  tabIndex={0}
                  onClick={() => setShowFull((v) => !v)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setShowFull((v) => !v);
                    }
                  }}
                  sx={{
                    color: theme.palette.text.info,
                    fontWeight: 600,
                    cursor: "pointer",
                    ml: 0.5,
                    "&:hover": { textDecoration: "underline" },
                  }}
                >
                  {showFull ? t("See Less") : t("See More")}
                </Box>
              </>
            )}
          </Typography>
        )}

        <Thumbs items={attachments} />
      </Stack>

      {review?.reply && (
        <>
          {showReply && (
            <Stack direction="row" sx={{ pl: "4px" }}>
              <Box
                aria-hidden
                sx={{
                  width: 20,
                  height: 63,
                  flexShrink: 0,
                  boxSizing: "border-box",
                  borderLeft: `2px dashed ${theme.palette.customColor.tagBg}`,
                  borderBottom: `2px dashed ${theme.palette.customColor.tagBg}`,
                  borderBottomLeftRadius: "8px",
                }}
              />
              <Box sx={{ flexGrow: 1, minWidth: 0, pt: "12px" }}>
                <Stack
                  spacing="15px"
                  sx={{
                    p: 2,
                    borderRadius: "6px",
                    backgroundColor: theme.palette.background.default,
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="flex-start"
                    justifyContent="space-between"
                    spacing="15px"
                  >
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing="5px"
                      minWidth={0}
                    >
                      <i
                        className="fi fi-rr-comments"
                        style={{
                          fontSize: "16px",
                          display: "flex",
                          lineHeight: 1,
                          color: theme.palette.customColor.textSecondary,
                        }}
                      />
                      <Typography
                        sx={{
                          fontWeight: 500,
                          fontSize: "14px",
                          lineHeight: 1.1,
                          letterSpacing: "-0.03em",
                          textTransform: "capitalize",
                          color: theme.palette.neutral[1050],
                        }}
                      >
                        {t("Reply By")} {storename}
                      </Typography>
                    </Stack>
                    <Typography sx={dateSx}>
                      {getDateFormat(review?.updated_at)}
                    </Typography>
                  </Stack>
                  <Stack spacing={1}>
                    <Typography sx={bodySx}>{review?.reply}</Typography>
                    <Thumbs items={replyAttachments} radius="4px" gap="10px" />
                  </Stack>
                </Stack>
              </Box>
            </Stack>
          )}
          <Stack alignItems="center">
            <Box
              role="button"
              tabIndex={0}
              onClick={toggleReply}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggleReply();
                }
              }}
              sx={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
                px: 2,
                py: 1,
                borderRadius: "8px",
                color: theme.palette.text.info,
                fontWeight: 600,
                fontSize: "14px",
                lineHeight: 1.2,
                letterSpacing: "-0.03em",
                cursor: "pointer",
                "&:hover": {
                  backgroundColor: alpha(theme.palette.text.info, 0.08),
                },
              }}
            >
              {showReply ? t("Hide Reply") : t("Show Reply")}
              <i
                className={
                  showReply
                    ? "fi fi-rs-angle-small-up"
                    : "fi fi-rs-angle-small-down"
                }
                style={{
                  fontSize: "16px",
                  display: "flex",
                  lineHeight: 1,
                }}
              />
            </Box>
          </Stack>
        </>
      )}
    </Stack>
  );
};

// The "Reviews" card: every review with its rating, photos and the store's
// reply. Shared by product pages and the rental vehicle page. With
// `collapsedCount`, only that many show until "See More" opens the rest;
// `totalCount` counts reviews not loaded yet, which `onExpand` can fetch.
export const ReviewsSection = ({
  reviews,
  storename,
  id,
  collapsedCount,
  totalCount,
  onExpand,
}) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  if (!reviews?.length) return null;

  const canCollapse =
    collapsedCount > 0 &&
    Math.max(totalCount ?? 0, reviews.length) > collapsedCount;
  const shown =
    canCollapse && !expanded ? reviews.slice(0, collapsedCount) : reviews;
  const toggleExpanded = () => {
    if (!expanded) onExpand?.();
    setExpanded((value) => !value);
  };

  return (
    <Stack
      id={id}
      spacing={2}
      sx={{
        width: "100%",
        scrollMarginTop: { xs: "70px", md: "100px" },
        backgroundColor: theme.palette.background.paper,
        borderRadius: "12px",
        p: { xs: 2, md: 2.5 },
      }}
    >
      <Typography
        component="h2"
        sx={{
          fontWeight: 700,
          fontSize: { xs: "18px", md: "24px" },
          lineHeight: 1.1,
          letterSpacing: { xs: "-0.03em", md: "-0.05em" },
          color: theme.palette.neutral[1050],
        }}
      >
        {t("Reviews")}
      </Typography>

      <Stack
        spacing={2.5}
        divider={
          <Box
            sx={{
              height: "1px",
              backgroundColor: theme.palette.customColor.tagBg,
            }}
          />
        }
      >
        {shown.map((review) => (
          <ReviewItem key={review?.id} review={review} storename={storename} />
        ))}
      </Stack>

      {canCollapse && (
        <Stack alignItems="center">
          <Box
            role="button"
            tabIndex={0}
            aria-expanded={expanded}
            onClick={toggleExpanded}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleExpanded();
              }
            }}
            sx={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              px: 2,
              py: 1,
              borderRadius: "8px",
              color: theme.palette.text.info,
              fontWeight: 600,
              fontSize: "14px",
              lineHeight: 1.2,
              letterSpacing: "-0.03em",
              cursor: "pointer",
              "&:hover": {
                backgroundColor: alpha(theme.palette.text.info, 0.08),
              },
            }}
          >
            {expanded ? t("See Less") : t("See More")}
            <i
              className={
                expanded ? "fi fi-rs-angle-small-up" : "fi fi-rs-angle-small-down"
              }
              style={{ fontSize: "16px", display: "flex", lineHeight: 1 }}
            />
          </Box>
        </Stack>
      )}
    </Stack>
  );
};

const ProductReviewsSection = ({ productId, storename }) => {
  const [offSet] = useState(1);
  const [page_limits] = useState(10);

  const { data, refetch } = useGetProductReviews({
    productId,
    offSet,
    page_limits,
  });

  useEffect(() => {
    if (productId) {
      refetch();
    }
  }, [productId]);

  const reviews = useMemo(() => data?.reviews ?? [], [data]);

  return (
    <ReviewsSection
      id="product-reviews-section"
      reviews={reviews}
      storename={storename}
    />
  );
};

export default ProductReviewsSection;
