import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import {
  AppBar,
  Toolbar,
  InputBase,
  IconButton,
  Typography,
  Box,
  Alert,
  Avatar,
  Skeleton,
  Button,
  Divider,
  Chip,
  CssBaseline,
  ThemeProvider,
  createTheme,
  useTheme,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import MenuIcon from "@mui/icons-material/Menu";
import PlayCircleFilledIcon from "@mui/icons-material/PlayCircleFilled";
import MicIcon from "@mui/icons-material/Mic";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import ThumbDownOutlinedIcon from "@mui/icons-material/ThumbDownOutlined";
import ReplyOutlinedIcon from "@mui/icons-material/ReplyOutlined";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import NotificationsIcon from "@mui/icons-material/Notifications";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";

interface Song {
  id: number;
  title: string;
  artist: string;
  album: string;
  genre: string;
  url: string;
}

const DEFAULT_THUMBNAIL =
  "https://images.unsplash.com/photo-1614680376573-df3480f0c6ff?auto=format&fit=crop&q=80&w=1600";

// Safely extract thumbnail from YouTube URL
const getYouTubeThumbnail = (url: string) => {
  if (!url) return DEFAULT_THUMBNAIL;
  const regExp =
    /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  const videoId = match && match[2].length === 11 ? match[2] : null;
  // Use 0.jpg as it is more reliably generated for all videos, or mqdefault.jpg
  return videoId
    ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`
    : DEFAULT_THUMBNAIL;
};

const getYouTubeId = (url: string) => {
  if (!url) return "";
  const regExp =
    /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : "";
};

const Player: React.FC<{
  song: Song | null;
  loading: boolean;
}> = ({ song, loading }) => {
  const [liked, setLiked] = useState<boolean | null>(null); // null=nothing, true=liked, false=disliked
  const [likeCount, setLikeCount] = useState(12000);
  const [subscribed, setSubscribed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showMore, setShowMore] = useState(false);

  const handleLike = () => {
    if (liked === true) {
      setLiked(null);
      setLikeCount((c) => c - 1);
    } else {
      setLiked(true);
      if (liked === false) setLikeCount((c) => c + 2);
      else setLikeCount((c) => c + 1);
    }
  };

  const handleDislike = () => {
    if (liked === false) {
      setLiked(null);
    } else {
      setLiked(false);
      if (liked === true) setLikeCount((c) => c - 1);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(song?.url || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Box sx={{ width: "100%" }}>
      {loading ? (
        <Box>
          <Skeleton
            variant="rectangular"
            sx={{
              width: "100%",
              aspectRatio: "16/9",
              borderRadius: { xs: 0, sm: 2 },
            }}
          />
          <Box sx={{ mt: 2, display: "flex", gap: 2 }}>
            <Skeleton variant="circular" width={40} height={40} />
            <Box sx={{ width: "100%" }}>
              <Skeleton variant="text" width="80%" height={32} />
              <Skeleton variant="text" width="40%" height={24} />
            </Box>
          </Box>
        </Box>
      ) : song ? (
        <>
          <Box
            sx={{
              width: "100%",
              aspectRatio: "16/9",
              bgcolor: "#000",
              position: "relative",
              borderRadius: { xs: 0, sm: 2 },
              overflow: "hidden",
            }}
          >
            <iframe
              key={song.url}
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${getYouTubeId(song.url)}`}
              style={{ position: "absolute", top: 0, left: 0, border: "none" }}
              allowFullScreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          </Box>
          <Box sx={{ pt: 1.5, pb: 3, px: { xs: 2, sm: 0 } }}>
            <Typography
              variant="h6"
              component="h1"
              color="text.primary"
              sx={{ fontWeight: 700, fontSize: "1.25rem" }}
              gutterBottom
            >
              {song.title}
            </Typography>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 2,
                mt: 0.5,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Avatar
                  sx={{
                    bgcolor: "primary.main",
                    color: "white",
                    width: 40,
                    height: 40,
                  }}
                >
                  {song.artist.charAt(0).toUpperCase()}
                </Avatar>
                <Box>
                  <Typography
                    variant="subtitle1"
                    color="text.primary"
                    sx={{ fontWeight: 600, lineHeight: 1.2, fontSize: "1rem" }}
                  >
                    {song.artist}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontSize: "0.75rem" }}
                  >
                    1.2M subscribers
                  </Typography>
                </Box>
                <Button
                  onClick={() => setSubscribed((s) => !s)}
                  variant="contained"
                  sx={{
                    ml: 2,
                    bgcolor: "action.hover",
                    color: "text.primary",
                    borderRadius: "18px",
                    textTransform: "none",
                    fontWeight: 600,
                    px: 2,
                    boxShadow: "none",
                    "&:hover": {
                      bgcolor: "action.selected",
                      boxShadow: "none",
                    },
                  }}
                  startIcon={
                    subscribed ? (
                      <NotificationsIcon sx={{ fontSize: 18 }} />
                    ) : null
                  }
                  endIcon={
                    subscribed ? (
                      <KeyboardArrowDownIcon sx={{ fontSize: 18 }} />
                    ) : null
                  }
                >
                  {subscribed ? "Subscribed" : "Subscribe"}
                </Button>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  sx={{
                    display: "flex",
                    bgcolor: "action.hover",
                    borderRadius: "18px",
                    overflow: "hidden",
                  }}
                >
                  <Button
                    onClick={handleLike}
                    startIcon={
                      liked === true ? (
                        <ThumbUpIcon sx={{ fontSize: 18 }} />
                      ) : (
                        <ThumbUpOutlinedIcon sx={{ fontSize: 18 }} />
                      )
                    }
                    sx={{
                      color: "text.primary",
                      bgcolor:
                        liked === true ? "action.selected" : "transparent",
                      textTransform: "none",
                      fontWeight: liked === true ? 700 : 500,
                      px: 2,
                      borderRadius: "18px 0 0 18px",
                      "&:hover": { bgcolor: "action.selected" },
                    }}
                  >
                    {likeCount >= 1000
                      ? `${(likeCount / 1000).toFixed(1)}K`
                      : likeCount}
                  </Button>
                  <Divider
                    orientation="vertical"
                    flexItem
                    sx={{ my: 1, borderColor: "divider" }}
                  />
                  <Button
                    onClick={handleDislike}
                    sx={{
                      color: "text.primary",
                      bgcolor:
                        liked === false ? "action.selected" : "transparent",
                      minWidth: "44px",
                      px: 1,
                      borderRadius: "0 18px 18px 0",
                      "&:hover": { bgcolor: "action.selected" },
                    }}
                  >
                    {liked === false ? (
                      <ThumbDownIcon sx={{ fontSize: 18 }} />
                    ) : (
                      <ThumbDownOutlinedIcon sx={{ fontSize: 18 }} />
                    )}
                  </Button>
                </Box>
                <Button
                  onClick={handleShare}
                  startIcon={
                    <ReplyOutlinedIcon sx={{ transform: "scaleX(-1)" }} />
                  }
                  sx={{
                    bgcolor: copied ? "#1a3a1a" : "action.hover",
                    color: copied ? "#4caf50" : "text.primary",
                    textTransform: "none",
                    fontWeight: 500,
                    borderRadius: "18px",
                    px: 2,
                    "&:hover": { bgcolor: "action.selected" },
                    transition: "all 0.2s",
                  }}
                >
                  {copied ? "Copied! ✓" : "Share"}
                </Button>
                <IconButton
                  sx={{
                    bgcolor: "action.hover",
                    color: "text.primary",
                    "&:hover": { bgcolor: "action.selected" },
                  }}
                >
                  <MoreHorizIcon />
                </IconButton>
              </Box>
            </Box>

            <Box
              onClick={() => setShowMore((s) => !s)}
              sx={{
                bgcolor: "action.hover",
                borderRadius: 3,
                p: 1.5,
                mt: 2,
                cursor: "pointer",
                "&:hover": { bgcolor: "action.selected" },
              }}
            >
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, color: "text.primary" }}
              >
                102K views • 2 weeks ago
              </Typography>
              <Typography
                variant="body2"
                sx={{ mt: 0.5, color: "text.primary" }}
              >
                Provided to YouTube by {song.artist}. Listen to "{song.title}"
                now on all platforms.
              </Typography>
              {showMore && (
                <Typography
                  variant="body2"
                  sx={{ mt: 1, color: "text.primary" }}
                >
                  Genre: {song.genre} • Album: {song.album}
                  <br />
                  Stream and download "{song.title}" by {song.artist} on all
                  major platforms including Spotify, Apple Music, and YouTube
                  Music.
                </Typography>
              )}
              <Typography
                variant="body2"
                sx={{ mt: 1, fontWeight: 600, color: "text.primary" }}
              >
                {showMore ? "Show less" : "Show more"}
              </Typography>
            </Box>
          </Box>
        </>
      ) : null}
    </Box>
  );
};

const SongList: React.FC<{
  songs: Song[];
  selectedId: number | null;
  onSelect: (song: Song) => void;
  filter: string;
}> = ({ songs, selectedId, onSelect, filter }) => {
  const theme = useTheme();

  const filtered = useMemo(
    () =>
      songs.filter(
        (s) =>
          s.title.toLowerCase().includes(filter.toLowerCase()) ||
          s.artist.toLowerCase().includes(filter.toLowerCase()),
      ),
    [songs, filter],
  );

  return (
    <Box sx={{ display: "flex", flexDirection: "column" }}>
      <Box
        sx={{
          display: "flex",
          gap: 1,
          mb: 2,
          overflowX: "auto",
          pb: 1,
          "&::-webkit-scrollbar": { display: "none" },
        }}
      >
        <Chip
          label="All"
          sx={{
            bgcolor: theme.palette.mode === "dark" ? "white" : "#0f0f0f",
            color: theme.palette.mode === "dark" ? "black" : "white",
            fontWeight: 500,
          }}
        />
        <Chip
          label="From related"
          sx={{
            bgcolor: "action.hover",
            color: "text.primary",
            fontWeight: 500,
            "&:hover": { bgcolor: "action.selected" },
          }}
        />
        <Chip
          label="Live"
          sx={{
            bgcolor: "action.hover",
            color: "text.primary",
            fontWeight: 500,
            "&:hover": { bgcolor: "action.selected" },
          }}
        />
        <Chip
          label="Recently uploaded"
          sx={{
            bgcolor: "action.hover",
            color: "text.primary",
            fontWeight: 500,
            "&:hover": { bgcolor: "action.selected" },
          }}
        />
      </Box>

      {filtered.length === 0 ? (
        <Box sx={{ p: 4, textAlign: "center" }}>
          <Typography color="text.secondary" variant="body2">
            No videos found.
          </Typography>
        </Box>
      ) : (
        <Box style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {filtered.map((song) => {
            const isSelected = selectedId === song.id;
            return (
              <Box
                key={song.id}
                onClick={() => onSelect(song)}
                sx={{
                  display: "flex",
                  gap: 1,
                  cursor: "pointer",
                  borderRadius: 2,
                  p: 0.5,
                  bgcolor: isSelected ? "action.selected" : "transparent",
                  "&:hover": { bgcolor: "action.hover" },
                }}
              >
                <Box
                  sx={{
                    width: 168,
                    minWidth: 168,
                    height: 94,
                    borderRadius: 2,
                    bgcolor: "grey.800",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  <img
                    src={getYouTubeThumbnail(song.url)}
                    alt={song.title}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      if (!target.src.includes("mqdefault.jpg")) {
                        // fallback to 0.jpg which is standard
                        const videoId = song.url.match(
                          /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/,
                        )?.[2];
                        if (videoId && videoId.length === 11) {
                          target.src = `https://img.youtube.com/vi/${videoId}/0.jpg`;
                        } else {
                          target.src = DEFAULT_THUMBNAIL;
                        }
                      }
                    }}
                  />
                  <Box
                    sx={{
                      position: "absolute",
                      bottom: 4,
                      right: 4,
                      bgcolor: "rgba(0,0,0,0.8)",
                      color: "white",
                      px: 0.5,
                      borderRadius: 1,
                      fontSize: "0.75rem",
                      fontWeight: 500,
                    }}
                  >
                    3:45
                  </Box>
                </Box>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography
                    variant="subtitle2"
                    color="text.primary"
                    sx={{
                      fontWeight: 600,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      lineHeight: 1.2,
                      mb: 0.5,
                    }}
                  >
                    {song.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      fontSize: "0.75rem",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    {song.artist}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontSize: "0.75rem" }}
                  >
                    102K views • 2 weeks ago
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
};

const AppContent: React.FC<{
  toggleColorMode: () => void;
  mode: "light" | "dark";
}> = ({ toggleColorMode, mode }) => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchSongs = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await axios.get(
          "https://song-api-4n4c.onrender.com/bolus/songs",
        );

        let fetchedSongs = [];
        if (Array.isArray(response.data)) {
          fetchedSongs = response.data;
        } else if (response.data?.songs && Array.isArray(response.data.songs)) {
          fetchedSongs = response.data.songs;
        } else if (response.data?.data && Array.isArray(response.data.data)) {
          fetchedSongs = response.data.data;
        } else {
          throw new Error(
            "API responded, but could not find an array of songs.",
          );
        }

        setSongs(fetchedSongs);
        setSelectedSong(fetchedSongs.length > 0 ? fetchedSongs[0] : null);
      } catch (err: any) {
        setError(`API Error: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchSongs();
  }, []);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", pb: 8 }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: "background.default",
          color: "text.primary",
          px: { xs: 1, md: 3 },
          py: 0.5,
        }}
      >
        <Toolbar disableGutters sx={{ justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <IconButton
              size="large"
              edge="start"
              sx={{ mr: 1, color: "text.primary" }}
            >
              <MenuIcon />
            </IconButton>
            <PlayCircleFilledIcon
              sx={{ color: "#FF0000", mr: 0.5, fontSize: 32 }}
            />
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                letterSpacing: -1,
                fontFamily: '"Oswald", "Roboto", sans-serif',
              }}
            >
              SongTube
            </Typography>
          </Box>

          <Box
            sx={{
              flex: 1,
              display: "flex",
              justifyContent: "center",
              px: { xs: 1, sm: 4 },
              maxWidth: 720,
            }}
          >
            <Box sx={{ display: "flex", width: "100%", alignItems: "center" }}>
              <Box
                sx={{
                  display: { xs: "none", sm: "flex" },
                  alignItems: "center",
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: "40px 0 0 40px",
                  px: 2,
                  py: 0.5,
                  width: "100%",
                  ml: { sm: 4, md: 8 },
                }}
              >
                <InputBase
                  placeholder="Search"
                  sx={{
                    flex: 1,
                    fontSize: "1rem",
                    ml: 1,
                    color: "text.primary",
                  }}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </Box>
              <IconButton
                sx={{
                  display: { xs: "none", sm: "flex" },
                  borderRadius: "0 40px 40px 0",
                  border: "1px solid",
                  borderColor: "divider",
                  borderLeft: "none",
                  bgcolor: "action.hover",
                  px: 3,
                  py: 1,
                }}
              >
                <SearchIcon />
              </IconButton>
              <IconButton
                sx={{
                  display: { xs: "none", sm: "flex" },
                  bgcolor: "action.hover",
                  color: "text.primary",
                  ml: 2,
                  "&:hover": { bgcolor: "action.selected" },
                }}
              >
                <MicIcon />
              </IconButton>
            </Box>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", pr: 1 }}>
            <IconButton
              onClick={toggleColorMode}
              color="inherit"
              sx={{ mr: 1 }}
            >
              {mode === "dark" ? <Brightness7Icon /> : <Brightness4Icon />}
            </IconButton>
            <IconButton
              sx={{
                display: { xs: "flex", sm: "none" },
                color: "text.primary",
              }}
            >
              <SearchIcon />
            </IconButton>
            <IconButton
              sx={{
                display: { xs: "none", sm: "flex" },
                color: "text.primary",
              }}
            >
              <MoreHorizIcon />
            </IconButton>
            <Button
              variant="outlined"
              sx={{
                borderRadius: "18px",
                ml: 2,
                textTransform: "none",
                fontWeight: 600,
                px: 2,
                borderColor: "divider",
                color: "primary.main",
              }}
            >
              Sign in
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        sx={{
          mt: { xs: 0, sm: 3 },
          px: { xs: 0, sm: 3, md: 4, lg: 6, xl: 8 },
          width: "100%",
        }}
      >
        {error && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "7fr 3fr", xl: "8fr 2.5fr" },
            gap: { xs: 2, lg: 3 },
            maxWidth: "1800px",
            margin: "0 auto",
          }}
        >
          <Box component="main">
            {/* CLEANED UP PROPS */}
            <Player song={selectedSong} loading={loading} />
          </Box>
          <Box component="aside" sx={{ px: { xs: 2, sm: 0 } }}>
            {/* CLEANED UP SELECT HANDLER */}
            <SongList
              songs={songs}
              selectedId={selectedSong?.id ?? null}
              onSelect={setSelectedSong}
              filter={search}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default function App() {
  const [mode, setMode] = useState<"light" | "dark">("dark");

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          ...(mode === "light"
            ? {
                background: { default: "#ffffff", paper: "#ffffff" },
                text: { primary: "#0f0f0f", secondary: "#606060" },
                action: { hover: "#f2f2f2", selected: "#e5e5e5" },
              }
            : {
                background: { default: "#0f0f0f", paper: "#0f0f0f" },
                text: { primary: "#ffffff", secondary: "#aaaaaa" },
                action: { hover: "#272727", selected: "#3f3f3f" },
              }),
        },
        typography: { fontFamily: '"Roboto", "Arial", sans-serif' },
      }),
    [mode],
  );

  const toggleColorMode = () =>
    setMode((prevMode) => (prevMode === "light" ? "dark" : "light"));

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppContent toggleColorMode={toggleColorMode} mode={mode} />
    </ThemeProvider>
  );
}
