import React, { useEffect, useRef } from "react";
import { Box, CircularProgress, styled } from "@mui/material";
import ChatMessages from "./ChatMessages";
import ChatMessageAdd from "./ChatMessageAdd";
import { makeStyles } from "@mui/styles";
import { useAvailableHeight } from "api-manage/hooks/custom-hooks/useAvailableHeight";
import ChatDetailShimmer from "../ai-chatbot/ChatDetailShimmer";

const useStyles = makeStyles((theme) => ({
  root: {
    "&::-webkit-scrollbar": {
      width: 7,
    },
    "&::-webkit-scrollbar-track": {
      boxShadow: `inset 0 0 6px rgba(0, 0, 0, 0.3)`,
    },
    "&::-webkit-scrollbar-thumb": {
      backgroundColor: "darkgrey",
      outline: `1px solid slategrey`,
    },
  },
}));
const StyledBox = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  flexGrow: 1,
  backgroundColor: theme.palette.background.custom6,
}));
export const ScrollToBottom = () => {
  const elementRef = useRef();
  useEffect(() => {
    elementRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
      inline: "nearest",
    });
  });
  return <div ref={elementRef} />;
};

// Loading placeholder with the same structure and measurement as ChatView
// (messages area + send box), so the panel keeps one height and layout from
// shimmer to loaded messages. The send box is shown but not interactive until
// the conversation is ready.
export const ChatViewShimmer = ({ userType, channelId, orderId }) => {
  const rootRef = useRef(null);
  const availableHeight = useAvailableHeight(rootRef, { bottomGap: 24 });

  return (
    <StyledBox
      ref={rootRef}
      sx={{ height: availableHeight, overflow: "hidden" }}
    >
      <Box sx={{ flex: "1 1 auto", minHeight: 0, overflow: "hidden", p: 2 }}>
        <ChatDetailShimmer />
      </Box>
      <Box sx={{ pointerEvents: "none" }} aria-hidden="true">
        <ChatMessageAdd
          isLoadingMessageSend={false}
          userType={userType}
          channelId={channelId}
          orderId={orderId}
        />
      </Box>
    </StyledBox>
  );
};

const ChatView = ({
  conversationData,
  handleChatMessageSend,
  messageIsLoading,
  handleScroll,
  scrollBottom,
  isFetchingNextPage,
  receiverType,
  isLoadingMessageSend,
  userType,
  channelId,
  orderId,
}) => {
  const classes = useStyles();
  const rootRef = useRef(null);

  const scrollerRef = useRef(null);
  const anchorHeightRef = useRef(null);

  const availableHeight = useAvailableHeight(rootRef, { bottomGap: 24 });

  // Older messages are prepended above the viewport: remember the content
  // height when the fetch starts, then shift scrollTop by however much it
  // grew so the user stays on the same message instead of jumping.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;
    if (isFetchingNextPage) {
      anchorHeightRef.current = scroller.scrollHeight;
      return undefined;
    }
    if (anchorHeightRef.current === null) return undefined;
    // ChatMessages copies the new pages into its own state in an effect, so
    // wait for that render to paint before measuring.
    let frame2;
    const frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() => {
        const grown = scroller.scrollHeight - anchorHeightRef.current;
        if (grown > 0) scroller.scrollTop += grown;
        anchorHeightRef.current = null;
      });
    });
    return () => {
      cancelAnimationFrame(frame1);
      cancelAnimationFrame(frame2);
    };
  }, [isFetchingNextPage]);

  return (
    <StyledBox
      ref={rootRef}
      sx={{ height: availableHeight, overflow: "hidden" }}
    >
      <Box
        ref={scrollerRef}
        sx={{
          overflowY: "scroll",
          flex: "1 1 auto",
          minHeight: 0,
          backgroundColor: (theme) => theme.palette.background.custom6,
        }}
        onScroll={handleScroll}
        className={classes.root}
      >
        {/* Zero-height sticky row: the spinner overlays the list, so showing
            it never changes the box height or shifts the messages. */}
        {isFetchingNextPage && (
          <Box
            sx={{
              position: "sticky",
              top: 0,
              height: 0,
              zIndex: 2,
              display: "flex",
              justifyContent: "center",
              overflow: "visible",
            }}
          >
            <Box
              sx={{
                mt: 1,
                p: 0.5,
                height: 36,
                width: 36,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "50%",
                boxShadow: 1,
                bgcolor: "background.paper",
              }}
            >
              <CircularProgress size={22} />
            </Box>
          </Box>
        )}
        {conversationData && (
          <ChatMessages
            conversationData={conversationData}
            scrollBottom={scrollBottom}
            receiverType={receiverType}
          />
        )}
      </Box>

      <ChatMessageAdd
        onSend={handleChatMessageSend}
        isLoadingMessageSend={isLoadingMessageSend}
        userType={userType}
        channelId={channelId}
        orderId={orderId}
      />
    </StyledBox>
  );
};
export default ChatView;
