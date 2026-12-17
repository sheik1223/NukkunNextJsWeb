import React, { useRef } from "react";
import useMediaQuery from "@mui/material/useMediaQuery";
import { ChatSidebarDesktop } from "./Chat.style";
import ChatContent from "./ChatContent";
import { CustomPaperBigCard } from "styled-components/CustomStyles.style";
import { useAvailableHeight } from "api-manage/hooks/custom-hooks/useAvailableHeight";

import "simplebar-react/dist/simplebar.min.css";

const ChatSideBar = ({
	chatFrom,
	open,
	isLoading,
	selectedId,
	handleReset,
	handleToggleSidebar,
	channelLoading,
	isFetched,
	channelList,
	handleChannelOnClick,
	searchSubmitHandler,
	setSearchValue,
	searchValue,
	handleSearch,
	userType,
	setUserType,
	setChannelId,
	setIsSidebarOpen,
	configData,
	setResetState,
}) => {
	const mdUp = useMediaQuery((theme) => theme.breakpoints.up("md"));
	const rootRef = useRef(null);
	const availableHeight = useAvailableHeight(rootRef, { bottomGap: 24 });

	if (mdUp) {
		return (
			<ChatSidebarDesktop
				ref={rootRef}
				variant="persistent"
				anchor="left"
				open={Boolean("true")}
				sx={{
					height: availableHeight,
					"& .MuiDrawer-paper": { height: availableHeight },
				}}
			>
				<ChatContent
					setIsSidebarOpen={setIsSidebarOpen}
					isFetched={isFetched}
					handleToggleSidebar={handleToggleSidebar}
					channelList={channelList}
					handleChannelOnClick={handleChannelOnClick}
					setSearchValue={setSearchValue}
					searchValue={searchValue}
					handleSearch={handleSearch}
					isLoading={isLoading}
					handleReset={handleReset}
					searchSubmitHandler={searchSubmitHandler}
					channelLoading={channelLoading}
					selectedId={selectedId}
					userType={userType}
					setUserType={setUserType}
					setChannelId={setChannelId}
					configData={configData}
					setResetState={setResetState}
				/>
			</ChatSidebarDesktop>
		);
	}
	return (
		<>
			{open && (
				<CustomPaperBigCard
					ref={rootRef}
					padding="0px"
					sx={{ height: availableHeight, overflow: "hidden" }}
				>
					{" "}
					<ChatContent
						setIsSidebarOpen={setIsSidebarOpen}
						isFetched={isFetched}
						handleToggleSidebar={handleToggleSidebar}
						channelList={channelList}
						handleChannelOnClick={handleChannelOnClick}
						setSearchValue={setSearchValue}
						searchValue={searchValue}
						handleSearch={handleSearch}
						isLoading={isLoading}
						handleReset={handleReset}
						searchSubmitHandler={searchSubmitHandler}
						channelLoading={channelLoading}
						selectedId={selectedId}
						userType={userType}
						setUserType={setUserType}
						setChannelId={setChannelId}
						configData={configData}
						setResetState={setResetState}
					/>
				</CustomPaperBigCard>
			)}
		</>
	);
};
export default ChatSideBar;
