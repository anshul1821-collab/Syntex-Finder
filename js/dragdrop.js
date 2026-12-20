/**
 * Syntax Fixer — Pointer Events Drag-and-Drop, Click-to-Place & Keyboard Slot System
 * No HTML5 Drag API. Works seamlessly with mouse, touch, pen, and keyboard.
 */
(function (root) {
  'use strict';

  function createDragDropManager(options) {
    options = options || {};
    var trayEl = options.trayEl;
    var workspaceEl = options.workspaceEl;

    var level = null;
    var activeEditor = null;
    var tiles = []; // [{ id, text, usedInSlotId }]
    var selectedTileId = null;
    var kbdSlotIdx = 0;

    // Active pointer drag state
    var dragState = null;

    function getSlotDefsMap() {
      var map = {};
      if (level && Array.isArray(level.slots)) {
        level.slots.forEach(function (s) { map[s.id] = s; });
      }
      return map;
    }

    function getTileById(id) {
      for (var i = 0; i < tiles.length; i++) {
        if (tiles[i].id === id) return tiles[i];
      }
      return null;
    }

    function getAllSlotElements() {
      return Array.prototype.slice.call(workspaceEl.querySelectorAll('[data-slot-id]'));
    }

    function renderTray() {
      if (!trayEl) return;
      trayEl.innerHTML = '';
      if (!level || !level.tray || level.tray.length === 0) return;

      for (var i = 0; i < tiles.length; i++) {
        var tile = tiles[i];
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tray-tile';
        btn.setAttribute('data-tile-id', tile.id);
        btn.textContent = tile.text;

        if (tile.usedInSlotId) {
          btn.classList.add('is-used');
          btn.disabled = true;
          btn.setAttribute('aria-label', 'Symbol ' + tile.text + ', placed in slot ' + tile.usedInSlotId);
        } else {
          if (selectedTileId === tile.id) {
            btn.classList.add('is-selected');
          }
          btn.setAttribute(
            'aria-label',
            'Symbol tile ' + tile.text + (selectedTileId === tile.id ? ', selected. Use arrow keys to choose a slot and press Enter to place.' : '. Drag to a slot or press Enter to select.')
          );
          btn.setAttribute('aria-pressed', selectedTileId === tile.id ? 'true' : 'false');
        }
        trayEl.appendChild(btn);
      }
    }

    function clearHoverGlows() {
      getAllSlotElements().forEach(function (el) {
        el.classList.remove('is-hover');
      });
    }

    function findSlotAtPoint(clientX, clientY) {
      var slots = getAllSlotElements();
      for (var i = 0; i < slots.length; i++) {
        var rect = slots[i].getBoundingClientRect();
        if (
          clientX >= rect.left - 8 &&
          clientX <= rect.right + 8 &&
          clientY >= rect.top - 8 &&
          clientY <= rect.bottom + 8
        ) {
          return slots[i];
        }
      }
      return null;
    }

    function placeTileInSlot(tileId, slotId) {
      var tile = getTileById(tileId);
      if (!tile || !activeEditor) return;

      if (typeof options.onFirstInteraction === 'function') options.onFirstInteraction();

      var currentSlots = activeEditor.getSlotValues();
      var prevOccupant = currentSlots[slotId];

      // If tile came from another slot, vacate that old slot first
      if (tile.usedInSlotId && tile.usedInSlotId !== slotId) {
        activeEditor.setSlotValue(tile.usedInSlotId, null);
      }

      // Return previous occupant of target slot to tray
      if (prevOccupant && prevOccupant.tileId !== tile.id) {
        var prevTile = getTileById(prevOccupant.tileId);
        if (prevTile) prevTile.usedInSlotId = null;
      }

      var slotDefs = getSlotDefsMap();
      var def = slotDefs[slotId];
      var isWrong = def ? (def.expected !== tile.text) : false;

      tile.usedInSlotId = slotId;
      selectedTileId = null;

      activeEditor.setSlotValue(slotId, {
        tileId: tile.id,
        text: tile.text,
        isWrong: isWrong
      });
      renderTray();

      if (root.SyntaxAudio) root.SyntaxAudio.playSfx('drop');

      // Pop / shake animation on the newly rendered slot
      var slotEl = workspaceEl.querySelector('[data-slot-id="' + slotId + '"]');
      if (slotEl) {
        slotEl.classList.remove('anim-slot-pop', 'anim-shake');
        void slotEl.offsetWidth;
        slotEl.classList.add(isWrong ? 'anim-shake' : 'anim-slot-pop');
      }

      if (isWrong && typeof options.onDistractorFeedback === 'function') {
        var fb = null;
        if (def && def.distractorFeedback && def.distractorFeedback[tile.text]) {
          fb = def.distractorFeedback[tile.text];
        } else {
          fb = {
            code: 'WRONG_SYMBOL_IN_SLOT',
            message: root.SyntaxValidator
              ? root.SyntaxValidator.pickMessage('WRONG_SYMBOL_IN_SLOT')
              : 'Hmm, that symbol doesn\'t look right for this slot!'
          };
        }
        options.onDistractorFeedback(slotId, fb);
      } else if (typeof options.onSlotChanged === 'function') {
        options.onSlotChanged();
      }
    }

    function removeTileFromSlot(slotId) {
      if (!activeEditor) return;
      var currentSlots = activeEditor.getSlotValues();
      var placed = currentSlots[slotId];
      if (!placed) return;

      if (typeof options.onFirstInteraction === 'function') options.onFirstInteraction();

      var tile = getTileById(placed.tileId);
      if (tile) tile.usedInSlotId = null;

      activeEditor.setSlotValue(slotId, null);
      renderTray();
      if (root.SyntaxAudio) root.SyntaxAudio.playSfx('pickup');
      if (typeof options.onSlotChanged === 'function') options.onSlotChanged();
    }

    function animateGhostBack(ghost, targetRect) {
      if (!ghost) return;
      if (!targetRect) {
        if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
        return;
      }
      var cx = targetRect.left + targetRect.width / 2;
      var cy = targetRect.top + targetRect.height / 2;
      ghost.style.transition = 'left 190ms ease, top 190ms ease, opacity 190ms ease, transform 190ms ease';
      ghost.style.left = cx + 'px';
      ghost.style.top = cy + 'px';
      ghost.style.opacity = '0.2';
      ghost.style.transform = 'translate(-50%, -50%) scale(0.85)';
      root.setTimeout(function () {
        if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
      }, 200);
    }

    function beginPointerInteraction(ev, sourceKind, tileId, originSlotId, originEl) {
      if (ev.button !== undefined && ev.button !== 0) return;
      var tile = getTileById(tileId);
      if (!tile) return;

      dragState = {
        pointerId: ev.pointerId,
        sourceKind: sourceKind, // 'tray' or 'slot'
        tileId: tileId,
        originSlotId: originSlotId || null,
        originRect: originEl.getBoundingClientRect(),
        startX: ev.clientX,
        startY: ev.clientY,
        isDragging: false,
        ghost: null
      };

      try {
        if (originEl.setPointerCapture) originEl.setPointerCapture(ev.pointerId);
      } catch (e) {}
    }

    function onPointerMove(ev) {
      if (!dragState || ev.pointerId !== dragState.pointerId) return;
      var dx = ev.clientX - dragState.startX;
      var dy = ev.clientY - dragState.startY;
      var dist = Math.sqrt(dx * dx + dy * dy);

      if (!dragState.isDragging && dist > 6) {
        dragState.isDragging = true;
        var tile = getTileById(dragState.tileId);
        var ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        ghost.textContent = tile ? tile.text : '';
        document.body.appendChild(ghost);
        dragState.ghost = ghost;
        if (root.SyntaxAudio) root.SyntaxAudio.playSfx('pickup');
      }

      if (dragState.isDragging && dragState.ghost) {
        dragState.ghost.style.left = ev.clientX + 'px';
        dragState.ghost.style.top = ev.clientY + 'px';
        clearHoverGlows();
        var hovered = findSlotAtPoint(ev.clientX, ev.clientY);
        if (hovered) {
          hovered.classList.add('is-hover');
        }
      }
    }

    function onPointerUp(ev) {
      if (!dragState || ev.pointerId !== dragState.pointerId) return;
      var ds = dragState;
      dragState = null;
      clearHoverGlows();

      if (ds.isDragging) {
        var targetSlotEl = findSlotAtPoint(ev.clientX, ev.clientY);
        if (targetSlotEl) {
          if (ds.ghost && ds.ghost.parentNode) ds.ghost.parentNode.removeChild(ds.ghost);
          placeTileInSlot(ds.tileId, targetSlotEl.getAttribute('data-slot-id'));
        } else {
          // Dropped outside any slot: if dragged from a filled slot, return it to tray
          if (ds.sourceKind === 'slot' && ds.originSlotId) {
            removeTileFromSlot(ds.originSlotId);
          }
          var trayTarget = trayEl ? trayEl.querySelector('[data-tile-id="' + ds.tileId + '"]') : null;
          animateGhostBack(ds.ghost, trayTarget ? trayTarget.getBoundingClientRect() : ds.originRect);
        }
      } else {
        // Click interaction (<= 6px movement)
        if (ds.sourceKind === 'tray') {
          if (selectedTileId === ds.tileId) {
            selectedTileId = null;
          } else {
            selectedTileId = ds.tileId;
            if (root.SyntaxAudio) root.SyntaxAudio.playSfx('pickup');
          }
          renderTray();
        } else if (ds.sourceKind === 'slot' && ds.originSlotId) {
          if (selectedTileId) {
            placeTileInSlot(selectedTileId, ds.originSlotId);
          } else {
            removeTileFromSlot(ds.originSlotId);
          }
        }
      }
    }

    function onPointerCancel(ev) {
      if (!dragState || ev.pointerId !== dragState.pointerId) return;
      if (dragState.ghost && dragState.ghost.parentNode) {
        dragState.ghost.parentNode.removeChild(dragState.ghost);
      }
      dragState = null;
      clearHoverGlows();
    }

    function onTrayPointerDown(ev) {
      var btn = ev.target.closest('[data-tile-id]');
      if (!btn || btn.disabled) return;
      // Ignore non-primary or keyboard-generated events
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      beginPointerInteraction(ev, 'tray', btn.getAttribute('data-tile-id'), null, btn);
    }

    function onTrayKeyDown(ev) {
      var btn = ev.target.closest('[data-tile-id]');
      if (!btn || btn.disabled) return;
      var tid = btn.getAttribute('data-tile-id');

      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        if (selectedTileId === tid) {
          selectedTileId = null;
        } else {
          selectedTileId = tid;
          if (root.SyntaxAudio) root.SyntaxAudio.playSfx('pickup');
          // Mark first slot ready for keyboard placement
          var slots = getAllSlotElements();
          if (slots.length > 0) {
            kbdSlotIdx = -1;
            slots.forEach(function (s) { s.classList.remove('is-keyboard-target'); });
            slots[0].classList.add('is-keyboard-target');
          }
        }
        renderTray();
        var newBtn = trayEl.querySelector('[data-tile-id="' + tid + '"]');
        if (newBtn) newBtn.focus();
        return;
      }

      if (selectedTileId && (ev.key === 'ArrowRight' || ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' || ev.key === 'ArrowUp')) {
        ev.preventDefault();
        var allSlots = getAllSlotElements();
        if (allSlots.length > 0) {
          if (kbdSlotIdx === -1) {
            kbdSlotIdx = (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') ? allSlots.length - 1 : 0;
          } else {
            var dir = (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') ? 1 : -1;
            kbdSlotIdx = (kbdSlotIdx + dir + allSlots.length) % allSlots.length;
          }
          allSlots.forEach(function (s) { s.classList.remove('is-keyboard-target'); });
          allSlots[kbdSlotIdx].classList.add('is-keyboard-target');
          allSlots[kbdSlotIdx].focus();
        }
        return;
      }

      if (ev.key === 'Escape' && selectedTileId) {
        ev.preventDefault();
        selectedTileId = null;
        getAllSlotElements().forEach(function (s) { s.classList.remove('is-keyboard-target'); });
        renderTray();
      }
    }

    function onWorkspacePointerDown(ev) {
      var slotEl = ev.target.closest('[data-slot-id]');
      if (!slotEl || !activeEditor) return;
      var slotId = slotEl.getAttribute('data-slot-id');
      var placed = activeEditor.getSlotValues()[slotId];
      if (placed) {
        beginPointerInteraction(ev, 'slot', placed.tileId, slotId, slotEl);
      } else if (selectedTileId) {
        // Empty slot tapped while a tray tile is selected
        ev.preventDefault();
        placeTileInSlot(selectedTileId, slotId);
      }
    }

    function onWorkspaceKeyDown(ev) {
      var slotEl = ev.target.closest('[data-slot-id]');
      if (!slotEl || !activeEditor) return;
      var slotId = slotEl.getAttribute('data-slot-id');
      var allSlots = getAllSlotElements();

      if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
        if (allSlots.length > 0) {
          ev.preventDefault();
          var idx = allSlots.indexOf(slotEl);
          var step = (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') ? 1 : -1;
          var nextIdx = (idx + step + allSlots.length) % allSlots.length;
          allSlots.forEach(function (s) { s.classList.remove('is-keyboard-target'); });
          allSlots[nextIdx].classList.add('is-keyboard-target');
          allSlots[nextIdx].focus();
        }
        return;
      }

      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        if (selectedTileId) {
          placeTileInSlot(selectedTileId, slotId);
          var updatedSlot = workspaceEl.querySelector('[data-slot-id="' + slotId + '"]');
          if (updatedSlot) updatedSlot.focus();
        } else {
          removeTileFromSlot(slotId);
        }
        return;
      }

      if (ev.key === 'Escape' && selectedTileId) {
        ev.preventDefault();
        selectedTileId = null;
        allSlots.forEach(function (s) { s.classList.remove('is-keyboard-target'); });
        renderTray();
      }
    }

    // Event Delegation on Tray
    if (trayEl) {
      trayEl.addEventListener('pointerdown', onTrayPointerDown);
      trayEl.addEventListener('keydown', onTrayKeyDown);
    }

    // Event Delegation on Workspace Slots
    if (workspaceEl) {
      workspaceEl.addEventListener('pointerdown', onWorkspacePointerDown);
      workspaceEl.addEventListener('keydown', onWorkspaceKeyDown);
    }

    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', onPointerUp);
    document.addEventListener('pointercancel', onPointerCancel);

    function destroy() {
      if (trayEl) {
        trayEl.removeEventListener('pointerdown', onTrayPointerDown);
        trayEl.removeEventListener('keydown', onTrayKeyDown);
      }
      if (workspaceEl) {
        workspaceEl.removeEventListener('pointerdown', onWorkspacePointerDown);
        workspaceEl.removeEventListener('keydown', onWorkspaceKeyDown);
      }
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointercancel', onPointerCancel);
      if (dragState && dragState.ghost && dragState.ghost.parentNode) {
        dragState.ghost.parentNode.removeChild(dragState.ghost);
      }
      dragState = null;
      selectedTileId = null;
    }

    function setLevel(lvl, editorRef) {
      level = lvl;
      activeEditor = editorRef;
      selectedTileId = null;
      if (dragState && dragState.ghost && dragState.ghost.parentNode) {
        dragState.ghost.parentNode.removeChild(dragState.ghost);
      }
      dragState = null;
      tiles = (lvl && lvl.tray ? lvl.tray : []).map(function (txt, idx) {
        return {
          id: 'tile_' + idx,
          text: txt,
          usedInSlotId: null
        };
      });
      renderTray();
    }

    function fillCanonicalSlots() {
      if (!level || !activeEditor) return;
      // Clear current slots first
      tiles.forEach(function (t) { t.usedInSlotId = null; });
      (level.slots || []).forEach(function (s) {
        activeEditor.setSlotValue(s.id, null);
      });
      // Match each slot expected value to an available tray tile
      (level.slots || []).forEach(function (s) {
        for (var i = 0; i < tiles.length; i++) {
          if (!tiles[i].usedInSlotId && tiles[i].text === s.expected) {
            tiles[i].usedInSlotId = s.id;
            activeEditor.setSlotValue(s.id, {
              tileId: tiles[i].id,
              text: tiles[i].text,
              isWrong: false
            });
            break;
          }
        }
      });
      selectedTileId = null;
      renderTray();
    }

    return {
      setLevel: setLevel,
      renderTray: renderTray,
      fillCanonicalSlots: fillCanonicalSlots,
      destroy: destroy
    };
  }

  root.SyntaxDragDrop = {
    createDragDropManager: createDragDropManager
  };
})(typeof window !== 'undefined' ? window : globalThis);
