import { Interactable } from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable";

/**
 * FocusRingController
 *
 * Owns: the visual state machine for the focus ring (Idle → Active → Complete).
 * Expects: a RenderMeshVisual on the same SceneObject, referenced via @input.
 * Must not: access sibling scripts in onAwake (IK subscription init rule).
 *
 * State machine:
 *   IDLE            – faint white outline, slow breathing pulse. Default on start.
 *   ACTIVE          – solid cyan fill, faster pulse. 15-second countdown.
 *   COMPLETE_FLASH  – brief white flash (0.4 s).
 *   COMPLETE_FADE   – fade from white to transparent (0.6 s).
 *   COMPLETE_HIDDEN – mesh invisible for 5 s, then back to IDLE.
 *
 * Click / pinch interaction is handled by IK's Interactable component, which
 * this script creates programmatically and wires inside OnStartEvent.
 * The scene's MouseInteractor fires Interactable events on mouse click in
 * Preview automatically — no manual TouchStartEvent mock needed.
 *
 * NOTE on COMPLETE_HIDDEN: We hide the mesh (setMaterial to transparent) rather
 * than disabling the SceneObject, so the UpdateEvent keeps running and can
 * re-enter IDLE after the 5-second wait.
 */

const SESSION_DURATION  = 15.0;  // seconds in ACTIVE state
const COMPLETE_FLASH    = 0.4;   // seconds for the white flash
const COMPLETE_FADE_DUR = 0.6;   // seconds to fade to invisible
const COMPLETE_HIDDEN   = 5.0;   // seconds ring stays invisible
const IDLE_PULSE_SPEED  = 1.5;   // rad/s for idle breathing
const ACTIVE_PULSE_SPEED = 5.0;  // rad/s for active pulse

type RingState = "IDLE" | "ACTIVE" | "COMPLETE_FLASH" | "COMPLETE_FADE" | "COMPLETE_HIDDEN";

@component
export class FocusRingController extends BaseScriptComponent {

  @input
  ringMesh: RenderMeshVisual;

  // The box collider half-extents in cm. Torus outer diameter is 12 cm → 6 cm.
  @input
  colliderHalfSize: number = 6;

  @input
  debugCollider: boolean = false;

  // ── private state ──────────────────────────────────────────────────────────
  private state: RingState = "IDLE";
  private stateTimer: number = 0;

  // Cached material clones so we can tween baseColor instance-locally.
  private idleMat:       Material | null = null;
  private activeMat:     Material | null = null;
  private transparentMat: Material | null = null;

  // ── lifecycle ──────────────────────────────────────────────────────────────

  onAwake(): void {
    if (!this.ringMesh) {
      print("[FocusRingController] ERROR: ringMesh @input is not wired.");
      return;
    }

    // Clone materials so colour changes are instance-local.
    const base = this.ringMesh.mainMaterial;
    if (base) {
      this.idleMat        = base.clone();
      this.activeMat      = base.clone();
      this.transparentMat = base.clone();

      // Idle: very faint blue-white.
      this.idleMat.mainPass.baseColor        = new vec4(0.9, 0.9, 1.0, 0.25);
      // Active: solid soft cyan.
      this.activeMat.mainPass.baseColor      = new vec4(0.0, 0.9, 0.9, 1.0);
      // Transparent: fully invisible (black = transparent on additive SPECS display).
      this.transparentMat.mainPass.baseColor = new vec4(0.0, 0.0, 0.0, 0.0);

      this.ringMesh.mainMaterial = this.idleMat;
    }

    // Create a flat box collider for IK hit testing.
    const collider = this.sceneObject.createComponent("Physics.ColliderComponent") as ColliderComponent;
    const shape = Shape.createBoxShape();
    const h = this.colliderHalfSize;
    // size is the full extent (not half), so double the half-size values.
    shape.size = new vec3(h * 2, h * 2, h * 0.7);
    collider.shape = shape;
    if (this.debugCollider) {
      collider.debugDrawEnabled = true;
    }

    // Create the Interactable on this SceneObject (property set in onAwake is fine).
    const interactable = this.sceneObject.createComponent(Interactable.getTypeName()) as Interactable;

    // Subscribe to IK events inside OnStartEvent — required by the IK init-order rule.
    this.createEvent("OnStartEvent").bind(() => {
      interactable.onTriggerStart.add((_e) => {
        this.handleTap();
      });
    });

    // Per-frame update.
    this.createEvent("UpdateEvent").bind((e: UpdateEvent) => {
      this.onUpdate(e.getDeltaTime());
    });
  }

  // ── interaction handler ────────────────────────────────────────────────────

  private handleTap(): void {
    if (this.state === "IDLE") {
      this.enterActive();
    } else if (this.state === "ACTIVE") {
      // Cancel mid-session → straight back to IDLE, timer resets.
      this.enterIdle();
    }
    // Taps during COMPLETE phases are ignored per the design brief.
  }

  // ── state transitions ──────────────────────────────────────────────────────

  private enterIdle(): void {
    this.state      = "IDLE";
    this.stateTimer = 0;
    if (this.idleMat) {
      this.ringMesh.mainMaterial = this.idleMat;
    }
  }

  private enterActive(): void {
    this.state      = "ACTIVE";
    this.stateTimer = 0;
    if (this.activeMat) {
      this.ringMesh.mainMaterial = this.activeMat;
    }
  }

  private enterCompleteFlash(): void {
    this.state      = "COMPLETE_FLASH";
    this.stateTimer = 0;
    // White flash material cloned from idleMat.
    if (this.idleMat) {
      const flashMat = this.idleMat.clone();
      flashMat.mainPass.baseColor = new vec4(1.0, 1.0, 1.0, 1.0);
      this.ringMesh.mainMaterial = flashMat;
    }
  }

  // ── per-frame update ───────────────────────────────────────────────────────

  private onUpdate(dt: number): void {
    this.stateTimer += dt;

    switch (this.state) {

      case "IDLE": {
        if (this.idleMat) {
          // Slow breathing: alpha oscillates between 0.17 and 0.33.
          const alpha = Math.sin(getTime() * IDLE_PULSE_SPEED) * 0.08 + 0.25;
          this.idleMat.mainPass.baseColor = new vec4(0.9, 0.9, 1.0, alpha);
        }
        break;
      }

      case "ACTIVE": {
        if (this.activeMat) {
          // Faster pulse: alpha oscillates between 0.70 and 1.0.
          const alpha = Math.sin(getTime() * ACTIVE_PULSE_SPEED) * 0.15 + 0.85;
          this.activeMat.mainPass.baseColor = new vec4(0.0, 0.9, 0.9, alpha);
        }
        if (this.stateTimer >= SESSION_DURATION) {
          this.enterCompleteFlash();
        }
        break;
      }

      case "COMPLETE_FLASH": {
        if (this.stateTimer >= COMPLETE_FLASH) {
          this.state      = "COMPLETE_FADE";
          this.stateTimer = 0;
        }
        break;
      }

      case "COMPLETE_FADE": {
        const t     = Math.min(this.stateTimer / COMPLETE_FADE_DUR, 1.0);
        const alpha = 1.0 - t;
        // Write onto the currently-set material (the flash clone).
        const mat = this.ringMesh.mainMaterial;
        if (mat) {
          mat.mainPass.baseColor = new vec4(1.0, 1.0, 1.0, alpha);
        }
        if (this.stateTimer >= COMPLETE_FADE_DUR) {
          // Switch to fully transparent material. The SceneObject stays enabled
          // so UpdateEvent keeps firing during COMPLETE_HIDDEN.
          if (this.transparentMat) {
            this.ringMesh.mainMaterial = this.transparentMat;
          }
          this.state      = "COMPLETE_HIDDEN";
          this.stateTimer = 0;
        }
        break;
      }

      case "COMPLETE_HIDDEN": {
        if (this.stateTimer >= COMPLETE_HIDDEN) {
          this.enterIdle();
        }
        break;
      }
    }
  }
}
