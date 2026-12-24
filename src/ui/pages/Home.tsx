import {
  Badge,
  Button,
  Card,
  CollapsibleCard,
  Icon,
  Select,
  Stat,
} from "@/ui/components";
import { modeLabel, pageKindLabel } from "@/ui/labels";
import { VIDEO_RATES } from "@/core/settings";
import { applyLanguage, t } from "@/core/i18n";
import { AutoTurnPanel } from "@/ui/panels/AutoTurnPanel";
import {
  SECTION_KEYS,
  isSectionOpen,
  openSection,
  toggleSection,
  type SectionKey,
} from "@/ui/sections";
import type { PageProps } from "./shared";

export function HomePage({ controller, state, onNavigate }: PageProps) {
  applyLanguage(state.settings.ui.language);
  const { page, questions, results, autoTurn, frames, settings } = state;
  const solved = questions.filter((question) => results[question.id]?.status === "solved").length;
  const pending = questions.filter((question) => results[question.id]?.status === "pending").length;
  const busy = ["scanning", "solving", "filling", "submitting"].includes(state.status);
  const examBlocked = page.kind === "exam" && !settings.solving.allowExam;
  const filledCount = state.filledQuestionIds.length;
  const hintMode = settings.solving.mode === "hint";
  const turnStatus = autoTurn.running
    ? autoTurn.message || t("home.autoTurnWaiting")
    : settings.autoTurn.enabled
      ? t("home.autoTurnEnabled")
      : t("home.autoTurnDisabled");
  const sectionStates = settings.ui.sectionStates ?? {};
  const openSolveSection = (key: SectionKey) => {
    openSection(controller, key);
    onNavigate("solve");
  };

  return (
    <div class="sh-stack">
      {examBlocked ? (
        <Card accent title={t("home.examProtectedTitle")} hint={t("home.examProtectedBody")}>
          <Button
            size="sm"
            variant="ghost"
            icon="shield"
            onClick={() => openSolveSection(SECTION_KEYS.solveSolving)}
          >
            {t("home.goSolveSettings")}
          </Button>
        </Card>
      ) : null}

      {!settings.ai.apiKey && settings.ai.enabled ? (
        <Card
          title={t("home.missingKeyTitle")}
          hint={t("home.missingKeyBody")}
          action={
            <Button
              size="sm"
              variant="ghost"
              icon="key"
              onClick={() => openSolveSection(SECTION_KEYS.solveAi)}
            >
              {t("home.configure")}
            </Button>
          }
        />
      ) : null}

      <div class="sh-grid">
        {/* 原顶部整行「页面状态」板块压缩到统计行第一个格子；「已连接帧」格子取消 */}
        <div
          class="sh-stat sh-stat--page"
          title={`${safeHost(page.url)}${frames.length > 1 ? t("home.frameCount", { count: frames.length }) : ""}`}
        >
          <div class="sh-row" style="justify-content:center;gap:5px">
            <Icon name="layers" size={15} />
            <span class="sh-stat__page-name">{pageKindLabel(page.kind)}</span>
          </div>
          <div class="sh-row" style="justify-content:center;gap:4px;margin-top:5px;flex-wrap:wrap">
            <Badge tone={page.supported ? "success" : "muted"}>
              {page.supported ? t("home.supported") : t("home.unsupported")}
            </Badge>
            <Badge tone={state.status === "error" ? "danger" : busy ? "warn" : "accent"}>
              {state.statusText || t("app.statusIdle")}
            </Badge>
          </div>
        </div>
        <Stat value={questions.length} label={t("home.statQuestions")} />
        <Stat value={solved} label={t("home.statSolved")} />
        <Stat value={pending} label={t("home.statPending")} />
      </div>

      <Card
        title={t("home.autoTurn")}
        hint={`${turnStatus} · ${
          settings.autoTurn.waitVideoEnd ? t("home.waitMedia") : t("home.noWaitMedia")
        }`}
        accent
        action={
          <Badge tone={autoTurn.running ? "success" : "muted"}>
            {autoTurn.running ? t("home.autoTurnRunning") : t("home.autoTurnStopped")}
          </Badge>
        }
      >
        <div class="sh-stack" style="gap:8px">
          <div class="sh-row sh-row--between">
            <span class="sh-small sh-muted">{t("home.steps", { count: autoTurn.steps })}</span>
            <div class="sh-row" style="gap:6px">
              <span class="sh-small sh-faint">{t("home.rate")}</span>
              <Select
                class="sh-select--compact"
                value={String(settings.video.playbackRate)}
                onChange={(event) =>
                  controller.saveSettings({
                    video: { playbackRate: Number(event.currentTarget.value) || 1 },
                  })
                }
                options={VIDEO_RATES.map((rate) => ({
                  value: String(rate),
                  label: `${rate}x`,
                }))}
              />
            </div>
          </div>
          <div class="sh-actions">
            {autoTurn.running ? (
              <Button size="sm" icon="pause" onClick={() => controller.stopAutoTurn()}>
                {t("home.stopTurn")}
              </Button>
            ) : (
              <Button
                size="sm"
                variant="primary"
                icon="play"
                disabled={!page.supported || busy}
                onClick={() => controller.startAutoTurn()}
              >
                {t("home.startTurn")}
              </Button>
            )}
            <Button size="sm" icon="scan" disabled={busy} onClick={() => void controller.refresh()}>
              {t("home.rescan")}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => openSection(controller, SECTION_KEYS.homeAutoTurn)}
            >
              {t("home.turnSettings")}
            </Button>
          </div>
        </div>
      </Card>

      <CollapsibleCard
        id={SECTION_KEYS.homeAutoTurn}
        title={t("home.autoTurnSettings")}
        hint={t("home.autoTurnSettingsHint")}
        summary={`${settings.autoTurn.enabled ? t("home.turnEnabled") : t("home.turnDisabled")} · ${
          settings.video.defaultMuted ? t("home.mutedOn") : t("home.mutedOff")
        }`}
        open={isSectionOpen(sectionStates, SECTION_KEYS.homeAutoTurn)}
        onToggle={() => toggleSection(controller, sectionStates, SECTION_KEYS.homeAutoTurn)}
      >
        <AutoTurnPanel controller={controller} state={state} />
      </CollapsibleCard>

      <Card
        title={t("home.quickActions")}
        hint={`${t("home.currentMode", { mode: modeLabel(settings.solving.mode) })} · ${t(
          "home.filledHint",
          { filled: filledCount, total: questions.length },
        )}`}
        action={
          <Button size="sm" variant="ghost" onClick={() => onNavigate("solve")}>
            {t("home.viewQuestions")}
          </Button>
        }
      >
        <div class="sh-actions">
          <Button
            size="sm"
            icon="wand"
            disabled={busy || questions.length === 0 || examBlocked}
            onClick={() => void controller.solve()}
          >
            {t("home.solve")}
          </Button>
          <Button
            size="sm"
            icon="check"
            disabled={busy || solved === 0 || examBlocked || hintMode}
            onClick={() => void controller.fillAll()}
          >
            {t("home.fillAll")}
          </Button>
          <Button
            size="sm"
            variant="primary"
            icon="send"
            disabled={busy || questions.length === 0 || examBlocked || hintMode}
            onClick={() => void controller.submit()}
          >
            {t("home.submit")}
          </Button>
        </div>
      </Card>
    </div>
  );
}

function safeHost(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}
