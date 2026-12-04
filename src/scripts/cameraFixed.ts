import { TargetCamera, Vector3 } from "@babylonjs/core";
import { IScript } from "babylonjs-editor-tools";
import { CameraManager, CameraRig } from "./cameraManager";
import { Arena } from "../entities/arena";

// Câmera 2: fixa, acompanha o personagem mantendo sempre a mesma distância e o mesmo ângulo.
export default class CameraFixed implements IScript, CameraRig {
    private static readonly SLOT = 2;

    private offset = Vector3.Zero();
    // Ponto (relativo ao jogador) para onde a câmera olha, e a rotação original do editor.
    private aimOffset = Vector3.Zero();
    private baseRotation = Vector3.Zero();
    private yaw = 0;
    private clamped = false;

    public constructor(public camera: TargetCamera) {}

    public onStart(): void {
        CameraManager.register(CameraFixed.SLOT, this);
    }

    public onStop(): void {
        CameraManager.unregister(CameraFixed.SLOT);
    }

    public init(target: Vector3): void {
        this.camera.computeWorldMatrix();
        this.offset = this.camera.getWorldMatrix().getTranslation().subtract(target);

        this.camera.parent = null;

        if (this.camera.rotationQuaternion) {
            this.camera.rotation = this.camera.rotationQuaternion.toEulerAngles();
            this.camera.rotationQuaternion = null;
        }
        this.baseRotation = this.camera.rotation.clone();

        // Onde o centro da tela encontra a altura do jogador: mirar nesse ponto
        // reproduz exatamente o ângulo original, então não há salto ao encostar na borda.
        const position = target.add(this.offset);
        const forward = this.camera.getDirection(Vector3.Forward());
        const distance = forward.y < -1e-3 ? (target.y - position.y) / forward.y : this.offset.length();
        this.aimOffset = position.add(forward.scale(distance)).subtract(target);
        this.yaw = Math.atan2(forward.x, forward.z);
    }

    public follow(target: Vector3): void {
        const position = this.camera.position;
        position.copyFrom(target).addInPlace(this.offset);
        const wantedX = position.x;
        const wantedZ = position.z;

        // Perto da borda a câmera desliza pela parede (mesma altura) em vez de sair da arena,
        // e gira só o necessário para continuar enquadrando o jogador.
        Arena.clampCamera(position);
        const clamped = position.x !== wantedX || position.z !== wantedZ;
        if (clamped) {
            this.camera.setTarget(target.add(this.aimOffset));
        } else if (this.clamped) {
            this.camera.rotation.copyFrom(this.baseRotation);
        }
        this.clamped = clamped;
    }

    // Direção horizontal (no plano XZ) para onde a câmera olha.
    // "Frente" do jogador = essa direção; "direita" = 90° à direita dela.
    // Fixo: o giro na borda não muda o sentido dos controles.
    public getYaw(): number {
        return this.yaw;
    }
}