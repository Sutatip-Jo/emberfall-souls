import { getLevelUpCost } from '../data/playerConfig';
import { SPELLS } from '../data/spells';
import { PlayerAttributes } from '../engine/types';
import { GameEngine, HudStateSnapshot } from '../game/GameEngine';

export class HudController {
  private hpFill = document.getElementById('hp-fill')!;
  private hpText = document.getElementById('hp-text')!;
  private manaFill = document.getElementById('mana-fill')!;
  private manaText = document.getElementById('mana-text')!;
  private staminaFill = document.getElementById('stamina-fill')!;
  private staminaText = document.getElementById('stamina-text')!;
  private flaskCount = document.getElementById('flask-count')!;
  private spellName = document.getElementById('spell-name')!;
  private soulsValue = document.getElementById('souls-value')!;
  private playerLevel = document.getElementById('player-level')!;

  private bossHud = document.getElementById('boss-hud')!;
  private bossName = document.getElementById('boss-name')!;
  private bossPhaseTag = document.getElementById('boss-phase-tag')!;
  private bossHpFill = document.getElementById('boss-hp-fill')!;

  private aiPanel = document.getElementById('ai-telemetry-panel')!;
  private aiPhase = document.getElementById('ai-phase')!;
  private aiHabit = document.getElementById('ai-habit')!;
  private aiLastMove = document.getElementById('ai-last-move')!;
  private aiReason = document.getElementById('ai-reason')!;

  private interactPrompt = document.getElementById('interact-prompt')!;
  private loreToast = document.getElementById('lore-toast')!;
  private loreTitle = document.getElementById('lore-title')!;
  private loreText = document.getElementById('lore-text')!;

  private centerBanner = document.getElementById('center-banner')!;
  private bannerTitle = document.getElementById('banner-title')!;
  private bannerSubtitle = document.getElementById('banner-subtitle')!;

  private bonfireModal = document.getElementById('bonfire-modal')!;
  private bfSouls = document.getElementById('bf-souls')!;
  private bfCost = document.getElementById('bf-cost')!;

  private hudVitals = document.getElementById('hud-vitals')!;
  private hudSouls = document.getElementById('hud-souls')!;
  private titleScreen = document.getElementById('title-screen')!;

  constructor(private engine: GameEngine, onStart: () => void, onReset: () => Promise<void>) {
    document.getElementById('btn-start-game')!.addEventListener('click', () => {
      this.titleScreen.classList.add('hidden');
      this.hudVitals.classList.remove('hidden');
      this.hudSouls.classList.remove('hidden');
      onStart();
    });

    document.getElementById('btn-reset-save')!.addEventListener('click', () => {
      void onReset();
    });

    const muteBtn = document.getElementById('btn-mute')!;
    muteBtn.addEventListener('click', () => {
      const next = !this.engine.audio.isMuted();
      this.engine.audio.setMuted(next);
      muteBtn.textContent = next ? 'Audio: OFF' : 'Audio: ON';
    });

    document.getElementById('btn-ai-hud')!.addEventListener('click', () => {
      this.engine.showAiTelemetry = !this.engine.showAiTelemetry;
    });

    document.getElementById('btn-leave-bonfire')!.addEventListener('click', () => {
      this.engine.closeBonfireMenu();
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && this.engine.bonfireMenuOpen) {
        this.engine.closeBonfireMenu();
      }
    });

    document.querySelectorAll<HTMLButtonElement>('.upgrade-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const attr = btn.dataset.attr as keyof PlayerAttributes;
        this.engine.levelUpAttribute(attr);
      });
    });
  }

  public sync(snap: HudStateSnapshot): void {
    this.hpFill.style.width = `${Math.max(0, (snap.hp / snap.maxHp) * 100)}%`;
    this.hpText.textContent = `${snap.hp} / ${snap.maxHp}`;

    this.manaFill.style.width = `${Math.max(0, (snap.mana / snap.maxMana) * 100)}%`;
    this.manaText.textContent = `${snap.mana} / ${snap.maxMana}`;

    this.staminaFill.style.width = `${Math.max(0, (snap.stamina / snap.maxStamina) * 100)}%`;
    this.staminaText.textContent = `${snap.stamina} / ${snap.maxStamina}`;

    this.flaskCount.textContent = String(snap.flaskCharges);
    this.spellName.textContent = SPELLS[snap.selectedSpell].name;
    this.soulsValue.textContent = snap.souls.toLocaleString();
    this.playerLevel.textContent = String(snap.level);

    // Boss Bar
    if (snap.boss.active) {
      this.bossHud.classList.remove('hidden');
      this.bossName.textContent = `${snap.boss.name} — ${snap.boss.title}`;
      this.bossPhaseTag.textContent = snap.boss.phase === 2 ? 'PHASE II • ABYSSAL PYRE' : 'PHASE I';
      this.bossHpFill.style.width = `${Math.max(0, (snap.boss.hp / snap.boss.maxHp) * 100)}%`;
    } else {
      this.bossHud.classList.add('hidden');
    }

    // AI Telemetry Overlay
    if (snap.showAiTelemetry) {
      this.aiPanel.classList.remove('hidden');
      if (snap.boss.telemetry) {
        const t = snap.boss.telemetry;
        this.aiPhase.textContent = `Phase: ${t.phase === 2 ? 'II (Unbound)' : 'I'}`;
        this.aiHabit.textContent = `Detected Style: ${t.dominantPlayerHabit}`;
        this.aiLastMove.textContent = `Last Action: ${t.lastChosenMove}`;
        this.aiReason.textContent = t.lastAdaptationReason;
      }
    } else {
      this.aiPanel.classList.add('hidden');
    }

    // Prompts & Lore
    if (snap.nearbyPrompt) {
      this.interactPrompt.textContent = snap.nearbyPrompt;
      this.interactPrompt.classList.remove('hidden');
    } else {
      this.interactPrompt.classList.add('hidden');
    }

    if (snap.loreBanner) {
      this.loreTitle.textContent = snap.loreBanner.title;
      this.loreText.textContent = snap.loreBanner.text;
      this.loreToast.classList.remove('hidden');
    } else {
      this.loreToast.classList.add('hidden');
    }

    // Center Banner
    if (snap.bannerMessage) {
      this.centerBanner.className = `center-banner ${snap.bannerMessage.kind}`;
      this.bannerTitle.textContent = snap.bannerMessage.title;
      this.bannerSubtitle.textContent = snap.bannerMessage.subtitle;
    } else {
      this.centerBanner.className = 'center-banner hidden';
    }

    // Bonfire Sanctuary Modal
    if (snap.bonfireMenuOpen) {
      this.bonfireModal.classList.remove('hidden');
      const cost = getLevelUpCost(snap.level);
      this.bfSouls.textContent = String(snap.souls);
      this.bfCost.textContent = String(cost);
      document.getElementById('attr-vitality')!.textContent = String(snap.attributes.vitality);
      document.getElementById('attr-endurance')!.textContent = String(snap.attributes.endurance);
      document.getElementById('attr-strength')!.textContent = String(snap.attributes.strength);
      document.getElementById('attr-intelligence')!.textContent = String(snap.attributes.intelligence);
      document.querySelectorAll<HTMLButtonElement>('.upgrade-btn').forEach((btn) => {
        btn.disabled = snap.souls < cost;
      });
    } else {
      this.bonfireModal.classList.add('hidden');
    }
  }
}
