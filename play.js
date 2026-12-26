// the Play button: fetches the game, shows how far it is, and hands it the whole window
(function () {
	var button = document.getElementById('play'), status = document.getElementById('status'), stage = document.getElementById('stage');
	var say = button.dataset, base = say.base || '';
	function fail(why) {
		document.body.classList.remove('playing');
		status.textContent = say.failed + (why ? ' (' + why + ')' : '');
		window.glitch(status.closest('.actions'));
	}
	button.addEventListener('click', function () {
		if (!document.createElement('canvas').getContext('webgl2')) return fail('WebGL2');
		button.disabled = true;
		status.textContent = say.loading;
		if (matchMedia('(pointer: coarse)').matches && document.documentElement.requestFullscreen) {
			document.documentElement.requestFullscreen().then(function () {
				if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {});
			}).catch(function () {});
		}
		var script = document.createElement('script');
		script.src = base + 'slipway.js';
		script.onerror = function () { fail('network'); };
		script.onload = function () {
			Slipway({
				canvas: document.getElementById('canvas'),
				locateFile: function (file) { return base + file; },
				setStatus: function (text) {
					var at = /\((\d+)\/(\d+)\)/.exec(text || '');
					if (at) status.textContent = say.loading + ' ' + Math.round(100 * at[1] / at[2]) + '%';
				},
				ready: function () {
					document.body.classList.add('playing');
					window.dispatchEvent(new Event('resize'));
					document.getElementById('canvas').focus();
				},
				failed: fail,
				onAbort: fail
			}).catch(function (e) { fail(e && e.message); });
		};
		document.body.appendChild(script);
	});
})();
