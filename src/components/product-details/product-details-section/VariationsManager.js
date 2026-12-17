import React, { useEffect, useState } from "react";
import { CustomStackFullWidth } from "../../../styled-components/CustomStyles.style";
import { Tooltip, Typography, useTheme } from "@mui/material";
import { t } from "i18next";
import { Stack } from "@mui/system";
import { CustomSizeBox } from "../ProductDetails.style";

const getSelectedIndex = (options, selectedOptions) => {
  let index = 0;
  options?.forEach((option, indexNumber) => {
    if (selectedOptions?.type?.split("-")?.includes(option.trim())) {
      index = indexNumber;
    }
  });
  return index;
};

const PHARMACY_SX = {
  container: { p: "20px", borderColor: "customColor.tagBg" },
  title: {
    fontWeight: 400,
    fontSize: "16px",
    lineHeight: 1.1,
    letterSpacing: "-0.03em",
    textTransform: "capitalize",
    color: "neutral.1050",
  },
  chip: { borderColor: "customColor.tagBg", maxWidth: "100%" },
  chipSelected: {
    borderColor: "customColor.textNeutral",
  },
  chipText: {
    fontWeight: 500,
    fontSize: "14px",
    letterSpacing: "-0.03em",
    color: "neutral.1050",
    maxWidth: "100%",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
};

const ChipLabel = ({ label, isPharmacy, sx }) => {
  const [isTruncated, setIsTruncated] = useState(false);

  const text = (
    <Typography
      sx={sx}
      onMouseEnter={
        isPharmacy
          ? ({ currentTarget: el }) =>
              setIsTruncated(el.scrollWidth > el.clientWidth)
          : undefined
      }
    >
      {label}
    </Typography>
  );

  if (!isPharmacy) return text;

  return (
    <Tooltip title={isTruncated ? label : ""} placement="top" arrow>
      {text}
    </Tooltip>
  );
};

const normalizeType = (str) => (str ?? "").replaceAll("-", "").replaceAll(" ", "");

const buildInitialValue = (productDetailsData) =>
  productDetailsData?.choice_options?.map((i) => ({
    type: i?.title,
    value:
      i?.options?.[
        getSelectedIndex(i?.options, productDetailsData?.selectedOption?.[0])
      ],
  }));

const VariationsManager = ({
  productDetailsData,
  handleChoices,
  isPharmacy = false,
  sx,
}) => {
  const theme = useTheme();
  const [choice, setChoice] = useState(null);
  const [value, setValue] = useState(buildInitialValue(productDetailsData));

  const availableTypes = isPharmacy
    ? new Set(
        (productDetailsData?.variations ?? []).flatMap((v) =>
          (v?.type ?? "").split("-").map((part) => normalizeType(part)),
        ),
      )
    : null;

  useEffect(() => {
    setValue(buildInitialValue(productDetailsData));
    setChoice(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productDetailsData?.store_id]);

  const handleClick = (values, index, choice) => {
    setValue((prev) => {
      prev[index].value = values;
      return [...prev];
    });
    setChoice(choice);
  };

  useEffect(() => {
    handleChoice(value);
  }, [value]);

  const handleChoice = (value) => {
    let finalVariation = "";
    value.forEach((item) => (finalVariation += item.value));
    let option = productDetailsData?.variations?.filter(
      (item) =>
        (item?.type ?? "").replaceAll("-", "").replaceAll(" ", "") ===
        finalVariation.replaceAll("-", "").replaceAll(" ", "")
    );

    if (choice && option?.length > 0) {
      handleChoices(option[0], choice);
    }
  };

  return (
    <CustomStackFullWidth
      spacing={2.5}
      sx={{
        p: 2.5,
        borderRadius: "12px",
        border: `1px solid ${theme.palette.customColor.tagBg}`,
        backgroundColor: theme.palette.background.paper,
        ...(isPharmacy && PHARMACY_SX.container),
        ...sx,
      }}
    >
      <Stack direction="row" flexWrap="wrap" useFlexGap columnGap={3} rowGap={2.5}>
      {productDetailsData?.choice_options?.map((choiceItem, choiceIndex) => {
        const selectedValue = value?.[choiceIndex]?.value;

        const isCombinationAvailable = (candidate) => {
          if (!isPharmacy || !productDetailsData?.variations?.length)
            return true;
          const trial = (value ?? []).map((item, i) =>
            i === choiceIndex ? candidate : item.value,
          );
          const finalVariation = normalizeType(trial.join(""));
          return productDetailsData.variations.some(
            (v) => normalizeType(v?.type) === finalVariation,
          );
        };

        return (
          <Stack spacing={1} key={choiceIndex} sx={{ width: "auto" }}>
            <Stack direction="row" spacing={0.75} alignItems="center">
              <Typography
                sx={{
                  fontWeight: 400,
                  fontSize: "16px",
                  lineHeight: 1.1,
                  letterSpacing: "-0.03em",
                  textTransform: "capitalize",
                  color: theme.palette.neutral[1050],
                  ...(isPharmacy && PHARMACY_SX.title),
                }}
              >
                {choiceItem?.title}
              </Typography>
            </Stack>

            <Stack
              direction="row"
              spacing={1.5}
              flexWrap="wrap"
              useFlexGap
            >
              {choiceItem?.options
                ?.filter(
                  (item) => !availableTypes || availableTypes.has(normalizeType(item))
                )
                ?.map((item, index) => {
                  const available = isCombinationAvailable(item);
                  return (
                    <CustomSizeBox
                      key={index}
                      onClick={
                        available
                          ? () => handleClick(item, choiceIndex, choiceItem)
                          : undefined
                      }
                      size={item}
                      productsize={selectedValue}
                      sx={{
                        ...(isPharmacy
                          ? {
                              ...PHARMACY_SX.chip,
                              ...(item === selectedValue &&
                                PHARMACY_SX.chipSelected),
                            }
                          : undefined),
                        ...(!available && {
                          opacity: 0.4,
                          cursor: "not-allowed",
                        }),
                      }}
                    >
                      <Tooltip
                        title={!available ? t("Not available") : ""}
                        placement="top"
                        arrow
                      >
                        <span>
                          <ChipLabel
                            label={item}
                            isPharmacy={isPharmacy}
                            sx={{
                              fontSize: "14px",
                              fontWeight: 500,
                              color: "inherit",
                              letterSpacing: "-0.42px",
                              lineHeight: 1.1,
                              whiteSpace: "nowrap",
                              textTransform: "capitalize",
                              ...(isPharmacy && PHARMACY_SX.chipText),
                            }}
                          />
                        </span>
                      </Tooltip>
                    </CustomSizeBox>
                  );
                })}
            </Stack>
          </Stack>
        );
      })}
      </Stack>

      {productDetailsData?.selectedOption?.length > 0 &&
        productDetailsData?.selectedOption?.[0]?.stock == 0 && (
          <Typography
            sx={{
              color: theme.palette.error.main,
              fontSize: "12px",
              fontWeight: 500,
            }}
          >
            *{t("This variation is out of stock")}
          </Typography>
        )}
    </CustomStackFullWidth>
  );
};

export default VariationsManager;
