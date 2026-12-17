import React from "react";
import RentalCardWrapper from "../global/RentalCardWrapper";
import { Box, Stack, Typography, useTheme } from "@mui/material";
import { t } from "i18next";
import VendorProfile from "../global/VendorProfile";
import { useRouter } from "next/router";

const VisitVendor = ({ vehicleDetails }) => {
	const theme = useTheme();
	const router = useRouter();

	const handleVisitVendorClick = () => {
		const moduleId = router?.query?.module || router?.query?.module_id;
		router.push({
			pathname: `/rental/provider/${vehicleDetails?.provider?.slug || vehicleDetails?.provider?.id}`,
			query: moduleId ? { module: moduleId } : {},
		});
	};

	const stats = [
		{
			key: "rating",
			showStar: true,
			value: vehicleDetails?.provider?.avg_rating?.toFixed(1),
			label: `${Number(vehicleDetails?.provider?.rating_count) || 0} ${t(
				"Reviews"
			)}`,
		},
		{
			key: "vehicle",
			value: vehicleDetails?.provider?.provider_total_vehicle_count,
			label: t("Total Vehicle"),
		},
		{
			key: "arrival",
			value: vehicleDetails?.provider?.delivery_time,
			label: t("Arrival time"),
		},
	];

	return (
		<RentalCardWrapper
			borderRadius="16px"
			padding="16px"
			sx={{ boxShadow: "none", gap: { xs: "12px", md: "16px" } }}
		>
			<VendorProfile
				vehicleDetails={vehicleDetails}
				onVisitVendor={handleVisitVendorClick}
			/>
			<Stack
				direction="row"
				alignItems="center"
				justifyContent="center"
				sx={{
					px: "8px",
					py: { xs: "8px", md: "12px" },
					borderRadius: "8px",
					backgroundColor: theme.palette.background.default,
				}}
			>
				{stats.map((item, index) => (
					<React.Fragment key={item.key}>
						{index > 0 && (
							<Box
								sx={{
									width: "1px",
									alignSelf: "stretch",
									flexShrink: 0,
									backgroundColor: theme.palette.customColor.tagBg,
								}}
							/>
						)}
						<Stack
							alignItems="center"
							justifyContent="center"
							spacing="4px"
							sx={{ flex: 1, minWidth: 0, textAlign: "center" }}
						>
							<Stack direction="row" alignItems="center" spacing="2px">
								{item.showStar && (
									<i
										className="fi fi-sr-star"
										style={{
											fontSize: "14px",
											lineHeight: 1,
											display: "flex",
											color: theme.palette.customColor.ratingStar,
										}}
									/>
								)}
								<Typography
									sx={{
										fontWeight: 700,
										fontSize: { xs: "14px", md: "16px" },
										lineHeight: 1.1,
										letterSpacing: "-0.03em",
										textTransform: "capitalize",
										whiteSpace: "nowrap",
										color: theme.palette.customColor.textNeutral,
									}}
								>
									{item.value}
								</Typography>
							</Stack>
							<Typography
								sx={{
									fontSize: "12px",
									lineHeight: 1.2,
									letterSpacing: "-0.03em",
									color: theme.palette.customColor.deliveryText,
								}}
							>
								{item.label}
							</Typography>
						</Stack>
					</React.Fragment>
				))}
			</Stack>
		</RentalCardWrapper>
	);
};

export default VisitVendor;
