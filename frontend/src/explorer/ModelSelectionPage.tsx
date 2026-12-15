import React, { useEffect } from "react";
import { useNavigate, generatePath } from "react-router-dom";
import { Box, Skeleton, Typography, useTheme } from "@mui/material";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { useModels } from "src/modelInfo/useModels";
import ImportProcessStateIcon from "src/modeldirectory/components/ImportProcessStateIcon/ImportProcessStateIcon";
import { ServiceError } from "src/error/error";
import { writeServiceErrorToLog } from "src/error/logger";
import ContentLayout from "src/theme/ContentLayout/ContentLayout";
import { routerPaths } from "src/app/routerPaths";
import AvailableLanguages from "src/modeldirectory/components/AvailableLanguages/AvailableLanguages";

const uniqueId = "3f7c1a5b-9e42-4d8f-b6c0-1a2e3f4d5c6b";

export const DATA_TEST_ID = {
  MODEL_SELECTION_PAGE: `model-selection-page-${uniqueId}`,
  MODEL_CARD: `model-selection-page-card-${uniqueId}`,
  MODEL_CARD_AVAILABLE_LANGUAGES: `model-selection-page-card-available-languages-${uniqueId}`,
};

const ModelSelectionPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { data: models = [], isPending: isLoading, isError, error } = useModels();

  useEffect(() => {
    if (isError) {
      if (error instanceof ServiceError) writeServiceErrorToLog(error, console.error);
      else console.error(error);
    }
  }, [isError, error]);

  const handleModelSelect = (modelId: string) => {
    navigate(generatePath(routerPaths.EXPLORER_OCCUPATIONS, { modelId }));
  };

  const renderContent = () => {
    if (isLoading) {
      return Array.from(new Array(6)).map((_, index) => (
        <Skeleton key={index} variant="rounded" width="100%" height={80} sx={{ borderRadius: "12px" }} />
      ));
    }
    if (models.length === 0) {
      return (
        <Typography variant="body1" color="text.secondary">
          No taxonomies available.
        </Typography>
      );
    }
    return models.map((m) => (
      <Box
        key={m.id}
        data-testid={`${DATA_TEST_ID.MODEL_CARD}-${m.id}`}
        onClick={() => handleModelSelect(m.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && handleModelSelect(m.id)}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          px: 2.5,
          py: 1.5,
          border: "1px solid",
          borderColor: "grey.200",
          borderRadius: "12px",
          bgcolor: "common.white",
          cursor: "pointer",
          outline: "none",
          transition: "border-color 0.15s ease, box-shadow 0.15s ease",
          "&:hover": {
            borderColor: "primary.light",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          },
          "&:focus-visible": {
            borderColor: "primary.main",
            boxShadow: "0 0 0 3px rgba(25,118,210,0.2)",
          },
        }}
      >
        <Box sx={{ fontSize: 28, flexShrink: 0, display: "flex" }}>
          <ImportProcessStateIcon importProcessState={m.importProcessState} />
        </Box>
        <Box flex={1} minWidth={0}>
          <Typography variant="body1" fontWeight={600} noWrap>
            {m.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {m.locale?.name} ({m.locale?.shortCode})
          </Typography>
          <Box marginTop={theme.tabiyaSpacing.xs}>
            <AvailableLanguages
              availableLanguages={m.availableLanguages}
              data-testid={`${DATA_TEST_ID.MODEL_CARD_AVAILABLE_LANGUAGES}-${m.id}`}
            />
          </Box>
        </Box>
        {m.version && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontFamily: "var(--font-mono)", fontWeight: 500, flexShrink: 0 }}
          >
            {m.version}
          </Typography>
        )}
        <ChevronRightIcon sx={{ color: "text.secondary", fontSize: 20, flexShrink: 0 }} />
      </Box>
    ));
  };

  return (
    <Box data-testid={DATA_TEST_ID.MODEL_SELECTION_PAGE} width="100%" height="100%">
      <ContentLayout
        headerComponent={
          <Box>
            <Typography variant="h2" color="text.primary">
              Explore a taxonomy
            </Typography>
            <Typography variant="body1" color="text.secondary" mt={theme.fixedSpacing(theme.tabiyaSpacing.sm)}>
              Select a taxonomy below to browse its occupations and skills.
            </Typography>
          </Box>
        }
        mainComponent={
          <Box display="flex" flexDirection="column" gap={theme.fixedSpacing(theme.tabiyaSpacing.md)} width="100%">
            {renderContent()}
          </Box>
        }
      />
    </Box>
  );
};

export default ModelSelectionPage;
