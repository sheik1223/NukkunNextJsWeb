import { Typography } from "@mui/material";
import { Stack } from "@mui/system";
import { useTranslation } from "react-i18next";
import {
	getAmountWithSign,
	getDiscountedAmount,
} from "../../../helper-functions/CardHelpers";

const PricePreviewWithStock = (props) => {
	const { state, theme, productDetailsData, hideUnit } = props;
	const { t } = useTranslation();
	const item = state.modalData[0];
	const isPharmacy =
		item?.module_type === "pharmacy" ||
		item?.module?.module_type === "pharmacy";

	const priceSx = isPharmacy
		? {
				fontSize: { xs: "24px", md: "32px" },
				lineHeight: 1.1,
				letterSpacing: "-0.02em",
				color: "neutral.1050",
				flexWrap: "wrap",
				gap: "4px",
				py: "2px",
				marginTop: 0,
		  }
		: { fontSize: { xs: "15px", sm: "24px", md: "32px" }, color: "neutral.1050" };
	const oldPriceSx = isPharmacy
		? {
				fontSize: { xs: "14px", md: "18px" },
				lineHeight: 1.2,
				letterSpacing: "-0.03em",
				color: "customColor.textDefaultSecondary",
				marginLeft: 0,
		  }
		: { fontSize: { xs: "13px", sm: "16px", md: "18px" } };

	const priceWithOrWithoutDiscount = (price) => {
		return (
			<Typography
				marginTop="5px !important"
				display="flex"
				alignItems="center"
				fontWeight="700"
				sx={priceSx}
				component="h2"
			>
				{price ===
				getDiscountedAmount(
					price,
					state.modalData[0]?.discount,
					state.modalData[0]?.discount_type,
					state.modalData[0]?.store_discount
				) ? (
					<>{getAmountWithSign(price)}</>
				) : (
					<>
						{
							<>
								{getAmountWithSign(
									getDiscountedAmount(
										price,
										state.modalData[0]?.discount,
										state.modalData[0]?.discount_type,
										state.modalData[0]?.store_discount
									)
								)}
								<Typography
									variant="body1"
									marginLeft="8px"
									fontWeight="400"
									color={theme.palette.customColor.textGray}
									sx={oldPriceSx}
								>
									<del>{getAmountWithSign(price)}</del>
								</Typography>
							</>
						}
					</>
				)}
			</Typography>
		);
	};
	const handlePriceRange = (priceOne, priceTwo) => {
		const minPrice = Math.min(Number(priceOne), Number(priceTwo));
		const maxPrice = Math.max(Number(priceOne), Number(priceTwo));
		return (
			<Typography
				marginTop="5px !important"
				display="flex"
				alignItems="center"
				fontWeight="700"
				sx={priceSx}
			>
				{Number(state?.modalData?.[0]?.discount ?? 0) === 0 ? (
					<>
						{`${getAmountWithSign(
							getDiscountedAmount(
								minPrice,
								state.modalData[0]?.discount,
								state.modalData[0]?.discount_type,
								state.modalData[0]?.store_discount
							)
						)} - ${getAmountWithSign(
							getDiscountedAmount(
								maxPrice,
								state.modalData[0]?.discount,
								state.modalData[0]?.discount_type,
								state.modalData[0]?.store_discount
							)
						)} `}
					</>
				) : (
					<>
						{`${getAmountWithSign(
							getDiscountedAmount(
								minPrice,
								state.modalData[0]?.discount,
								state.modalData[0]?.discount_type,
								state.modalData[0]?.store_discount
							)
						)} - ${getAmountWithSign(
							getDiscountedAmount(
								maxPrice,
								state.modalData[0]?.discount,
								state.modalData[0]?.discount_type,
								state.modalData[0]?.store_discount
							)
						)} `}

						<Typography
							variant="body1"
							marginLeft="8px"
							fontWeight="400"
							color={theme.palette.customColor.textGray}
							sx={oldPriceSx}
						>
							<del>
								{`${getAmountWithSign(minPrice)} - ${getAmountWithSign(
									maxPrice
								)}`}
							</del>
						</Typography>
					</>
				)}
			</Typography>
		);
	};
	const handlePrice = () => {
		if (state?.modalData[0]?.variations?.length > 0) {
			const variationPrices = state?.modalData[0]?.variations
				?.map((variation) => Number(variation?.price))
				?.filter((price) => Number.isFinite(price));
			if (!variationPrices?.length) {
				return <>{priceWithOrWithoutDiscount(state?.modalData[0]?.price)}</>;
			}
			const minVariationPrice = Math.min(...variationPrices);
			const maxVariationPrice = Math.max(...variationPrices);

			if (minVariationPrice === maxVariationPrice) {
				return <>{priceWithOrWithoutDiscount(minVariationPrice)}</>;
			} else {
				return (
					<Stack direction="row" alignItems="center">
						{handlePriceRange(
							minVariationPrice,
							maxVariationPrice
						)}
					</Stack>
				);
			}
		} else {
			return <>{priceWithOrWithoutDiscount(state?.modalData[0]?.price)}</>;
		}
	};

	if (!isPharmacy) return <>{handlePrice()}</>;

	return (
		<Stack>
			{handlePrice()}
			{item?.unit_type && !hideUnit && (
				<Typography
					sx={{
						fontSize: "16px",
						lineHeight: 1.2,
						letterSpacing: "-0.03em",
						color: "customColor.textDefaultSecondary",
					}}
				>
					{t("Per")} {item.unit_type}
				</Typography>
			)}
		</Stack>
	);
};

PricePreviewWithStock.propTypes = {};

export default PricePreviewWithStock;
