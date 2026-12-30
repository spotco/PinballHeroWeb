import { FlxPoint, Vector3D, FlxBar, FlxG } from './flixel/index.js';
import { GameObject } from './GameObject.js';
import { Resource } from './Resource.js';
import { Util } from './Util.js';
import { RotateFadeParticle } from './particles/RotateFadeParticle.js';
import { CameraFocusEvent } from './CameraFocusEvent.js';
import { GameEngineState } from './GameEngineState.js';

export class PlayerBall extends GameObject {
	static CELEBRATORY_TIME = 60;
	static SIGN_TIME = 40;
	static SPAWN_CT = 0;
	static STAR_COLORS = [0x80D5D5, 0xBFEAEA, 0xFFFFFF, 0x71DD55, 0xA6EA95, 0x9FDFDF, 0xF1F163];
	static TIMESTAMP_CT = 0;
	static _is_nth_group_sort = [];

	constructor() {
		super();
		this._isPlayerBall = true;
		this.tmp = 0;
		this._battling_enemies = [];
		this._visiting_landmark = null;
		this._hitpoints = 20;
		this._max_hitpoints = 20;
		this._invuln_ct = 0;
		this._spawn_ct = 0;
		this._name = 'Adventurer';
		this._death_cause = '';
		this._healthbar = null;
		this._test = 0;
		this._pause_time = 0;
		this._sign_time = 0;
		this._health_decr_ct = 0;
		this._launched_ct = 0;
		this._actual_position = new FlxPoint();
		this._first_battle_tick = false;
		this._attack_anim_ct = 0;
		this._attack_anim_ct_max = 20;
		this._attack_random_dir = new Vector3D();
		this._timestamp = 0;
	}

	init(spawn_ct = -1) {
		this.reset(0, 0);
		if (spawn_ct === -1) {
			this._spawn_ct = PlayerBall.SPAWN_CT;
			PlayerBall.SPAWN_CT = (PlayerBall.SPAWN_CT + 1) % 4;
		} else {
			this._spawn_ct = spawn_ct;
		}
		this.destroyAnims();
		if (this._spawn_ct === 0) {
			this.loadGraphic(Resource.PLAYER, true, false, 45, 52);
			this.addAnimation('attack', [0, 1], 5);
			this.addAnimation('walk', [2, 3], 5);
			this._name = 'Fighter';
		} else if (this._spawn_ct === 1) {
			this.loadGraphic(Resource.PLAYER_WIZARD, true, false, 46, 48);
			this.addAnimation('attack', [2, 3], 5);
			this.addAnimation('walk', [0, 1], 5);
			this._name = 'Mage';
		} else if (this._spawn_ct === 2) {
			this.loadGraphic(Resource.PLAYER_ARCHER, true, false, 46, 73);
			this.addAnimation('attack', [2, 3], 5);
			this.addAnimation('walk', [0, 1], 5);
			this._name = 'Archer';
		} else {
			this.loadGraphic(Resource.PLAYER_KNIGHT, true, false, 46, 68);
			this.addAnimation('attack', [2, 3], 5);
			this.addAnimation('walk', [0, 1], 5);
			this._name = 'Knight';
		}
		this._death_cause = '';
		this._healthbar = null;
		this._hitpoints = this._max_hitpoints;
		this._battling_enemies.length = 0;
		this._pause_time = 0;
		this._sign_time = 0;
		this._attack_anim_ct = Util.float_random(this._attack_anim_ct_max - 5, this._attack_anim_ct_max + 5);
		this._visiting_landmark = null;
		this._first_battle_tick = false;
		this._launched_ct = 0;
		this.visible = true;
		this.alpha = 1;
		this.angle = 0;

		this.set_scale(1);
		this.play('walk');
		this.set_timestamp();
		this._invuln_ct = 0;
		this._health_decr_ct = 400;
		return this;
	}

	get_name() {
		return this._name;
	}

	should_remove(g) {
		return this._hitpoints <= 0;
	}

	do_remove(g) {
		if (this._healthbar != null) g._healthbars.remove(this._healthbar);
		this._healthbar = null;
		this.kill();

		GameEngineState.particle_cons(RotateFadeParticle, g._particles)
			.init(this.get_center().x - 14, this.get_center().y - 22, Resource.HEROGHOST)
			.p_set_ctspeed(0.005)
			.p_set_alpha(1, 0)
			.p_set_velocity(0, Util.float_random(-0.1, -0.6))
			.ghost_anim();

		g._camera_focus_events.push(new CameraFocusEvent(this.get_center().x, this.get_center().y, 50, 1.1));

		g._chatmanager.push_message(
			this._death_cause.length === 0 ? (this.get_name() + ' has fallen from fatigue!') : this._death_cause
		);
		FlxG.play(Resource.SFX_GAMEOVER);
	}

	update_health_bar(g) {
		if (this._hitpoints >= this._max_hitpoints) return;
		if (this._healthbar == null) {
			this._healthbar = new FlxBar(0, 0, FlxBar.FILL_LEFT_TO_RIGHT, 30, 4, this, '_hitpoints', 0, this._max_hitpoints);
			this._healthbar.cameras = [g._gamecamera];
			g._healthbars.add(this._healthbar);
		}
		this._healthbar.trackParent(9, 3);
	}

	hitSign(g) {
		if (this._sign_time > 0) {
			return;
		}
		this._sign_time = PlayerBall.SIGN_TIME;

		GameEngineState.particle_cons(RotateFadeParticle, g._particles)
			.init(this._actual_position.x, this._actual_position.y - 10, Resource.QUESTION)
			.p_set_delay(Util.float_random(0, 10))
			.p_set_alpha(0.8, 0)
			.p_set_velocity(0, Util.float_random(-1.2, -1))
			.p_set_ctspeed(0.01);
	}

	game_update(g) {
		this._invuln_ct--;
		this.update_health_bar(g);

		if (this._visiting_landmark != null) {
			this.visible = false;
		} else {
			this.visible = true;
		}

		if (!g.pt_in_gamearea(this.get_center().x, this.get_center().y)) {
			this._hitpoints--;
		}

		for (let i = this._battling_enemies.length - 1; i >= 0; i--) {
			if (!this._battling_enemies[i].alive) {
				this._battling_enemies.splice(i, 1);
				this._pause_time = PlayerBall.CELEBRATORY_TIME;
				this.play('walk');

				for (let j = 0; j < 10; j++) {
					GameEngineState.particle_cons(RotateFadeParticle, g._particles)
						.init(
							this._actual_position.x + Util.float_random(-50, -10),
							this._actual_position.y + Util.float_random(-10, 10),
							Resource.SPARKLE
						)
						.p_set_scale(Util.float_random(0.3, 0.5))
						.p_set_delay(Util.float_random(0, 10))
						.p_set_vr(Util.float_random(-10, 10))
						.p_set_alpha(0.8, 0)
						.p_set_velocity(0, Util.float_random(-3, -1))
						.p_set_ctspeed(0.025)
						.p_set_color(PlayerBall.STAR_COLORS[Math.floor(Math.random() * PlayerBall.STAR_COLORS.length)]);
				}
			}
		}

		if (this._sign_time > 0) {
			this._sign_time--;
		} else if (this._pause_time > 0) {
			this._pause_time--;
			this.update_celebrate_anim();
		} else if (this._battling_enemies.length > 0) {
			const attack_this_frame = this.attack_animation_update();
			this.play('attack');
			if (attack_this_frame) {
				FlxG.play(Resource.SFX_HIT);
				for (let i = this._battling_enemies.length - 1; i >= 0; i--) {
					this._battling_enemies[i]._hitpoints -= 1;
					const hfp = new Vector3D(
						this._battling_enemies[i].get_center().x - this.get_center().x,
						this._battling_enemies[i].get_center().y - this.get_center().y
					);
					hfp.scaleBy(0.5);
					GameEngineState.particle_cons(RotateFadeParticle, g._particles)
						.init(
							this.get_center().x + hfp.x + Util.float_random(-3, 3),
							this.get_center().y + hfp.y + Util.float_random(-3, 3)
						)
						.p_set_scale(Util.float_random(0.5, 0.8));
					break;
				}
			}
		} else if (this._visiting_landmark != null) {
			// Hidden while inside landmark
		} else {
			this._first_battle_tick = false;
			this._attack_anim_ct = 0;
			const center = this.get_center();

			if (Util.point_dist(this.velocity.x, this.velocity.y, 0, 0) > 30) {
				const max = Util.normalized(this.velocity.x, this.velocity.y);
				max.scaleBy(30);
				this.velocity.x = max.x;
				this.velocity.y = max.y;
			}

			center.x += this.velocity.x;
			center.y += this.velocity.y;
			this.velocity.y += 0.135;
			this.set_centered_position(center.x, center.y);
			this._launched_ct++;
		}
	}

	get_center() {
		return new FlxPoint(this.x + 25, this.y + 25);
	}

	set_centered_position(x, y) {
		this._actual_position.x = x;
		this._actual_position.y = y;
		return super.set_centered_position(x, y);
	}

	attack_animation_update() {
		if (this._attack_anim_ct <= 0) {
			this._attack_anim_ct = Util.float_random(this._attack_anim_ct_max - 5, this._attack_anim_ct_max + 5);

			if (!this._first_battle_tick) {
				this._attack_random_dir = Util.normalized(-this.velocity.x, -this.velocity.y);
				this._attack_random_dir.scaleBy(50);
				this._first_battle_tick = true;
			} else {
				this._attack_random_dir = Util.normalized(Util.float_random(-1, 1), Util.float_random(-1, 1));
				this._attack_random_dir.scaleBy(10);
			}
			return true;
		} else {
			this._attack_anim_ct--;
			const theta = (1 - (this._attack_anim_ct / this._attack_anim_ct_max)) * Math.PI;
			super.set_centered_position(
				this._actual_position.x + Math.sin(theta) * this._attack_random_dir.x,
				this._actual_position.y + Math.sin(theta) * this._attack_random_dir.y
			);
			return false;
		}
	}

	update_celebrate_anim() {
		this.angle = 0;
		if (this._attack_anim_ct <= 0) {
			this._attack_anim_ct = Util.float_random(this._attack_anim_ct_max * 0.8 - 5, this._attack_anim_ct_max * 0.8 + 5);
			this._attack_random_dir = Util.normalized(Util.float_random(-1, 1), Util.float_random(-1, 1));
			return true;
		} else {
			this._attack_anim_ct--;
			const theta = (1 - (this._attack_anim_ct / this._attack_anim_ct_max)) * Math.PI;
			super.set_centered_position(this._actual_position.x, this._actual_position.y + Math.sin(theta) * 15);
			return false;
		}
	}

	set_timestamp() {
		this._timestamp = PlayerBall.TIMESTAMP_CT++;
		return this;
	}

	is_nth_is_group(group) {
		const sortArr = PlayerBall._is_nth_group_sort;
		sortArr.length = 0;
		for (let i = 0; i < group.length; i++) {
			const m = group.members[i];
			if (m && m.alive) {
				sortArr.push(m);
			}
		}
		sortArr.sort((a, b) => a._timestamp - b._timestamp);
		for (let i = 0; i < sortArr.length; i++) {
			if (sortArr[i] === this) {
				sortArr.length = 0;
				return i;
			}
		}
		sortArr.length = 0;
		return -1;
	}
}
