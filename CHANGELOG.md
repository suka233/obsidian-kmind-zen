# KMind Zen Obsidian Changelog

## 0.39.0 - 2026-12-26

### English

#### New

- Mac trackpad support: “Wheel behavior” in the plugin settings has a new “Automatic” option, the default for new users. Swiping on a trackpad or Magic Mouse pans the canvas, a pinch zooms, and a regular mouse wheel still zooms. If you are upgrading, your setting stays as it is; the first time you zoom by swiping on a Mac trackpad, a one-time notice offers to switch. The wheel works as before on Windows and Linux.

#### Fixes

- Fixed an issue where group and icon names in the icon picker did not follow the interface language.

#### Improvements

- Pinching on a trackpad now zooms the canvas in step with your fingers; it used to lag behind. Ctrl/Cmd + wheel zooms at the same speed as before.
- When you edit whiteboard text or sticky notes on a phone, the canvas now shows what you type before you tap “Done”.
- On phones, the guide on an empty whiteboard disappears as soon as you tap a whiteboard tool or start using the canvas, keeping the canvas clear.
- Long English words now wrap more naturally in menus and the formatting panel on phones.

#### Other

- On a Mac, “Automatic” can take some mice with smooth scrolling for a trackpad, so their wheel pans. To keep zooming with the wheel, set “Wheel behavior” to “Zoom directly”.

### 中文

#### 新增

- 适配 Mac 触摸板：插件设置里的「滚轮行为」新增「自动」，新用户默认使用。触摸板和妙控鼠标滑动时平移画布，捏合缩放，普通鼠标的滚轮照旧缩放。升级的用户保持原来的设置，在 Mac 上第一次用触摸板滑动缩放时会提示一次，可以直接切换。Windows 和 Linux 上的滚轮用法不变。

#### 修复

- 修复图标选择面板中的分组名称和图标名称未跟随界面语言的问题。

#### 优化

- 触摸板捏合缩放时，画布跟着手指同步缩放，以前偏慢。Ctrl / ⌘ + 滚轮的缩放速度不变。
- 手机上编辑白板文字和便签时，画布会实时显示正在输入的内容，无需等到点击「完成」。
- 手机上打开空白板后，点击任意白板工具或开始操作画布，引导卡会自动收起，避免遮挡画布。
- 优化手机端菜单和格式面板中较长英文单词的换行显示。

#### 其它

- 少数带平滑滚动的鼠标在 Mac 上会被「自动」当成触摸板，滚轮变成平移。想继续用滚轮缩放，把「滚轮行为」改成「直接缩放」即可。

## 0.38.0 - 2026-12-13

### English

#### New

- Use KMind Zen in Obsidian on phones and tablets (iOS and Android): create, open and edit maps with autosave, and use history, export, [[ completion, vault links and map embeds in notes.
- Phones get a bottom action bar that stays clear of Obsidian's floating navigation bar: with nothing selected it offers undo, redo, search, whiteboard, fit to screen, minimap and “More”; with a node selected it switches to undo, redo, sibling, child, collapse, properties and “More”. Buttons are dimmed when the map is read-only. Tablets and computers keep their current layout.
- On phones, new nodes and renames are typed in a bottom composer: the input row sits right above the keyboard with a row of quick keys above it. Tap ⊕ to switch to the Structure, Format and Properties pages, where you can insert formulas, code blocks, images and links, and set tasks, fill color, icons, notes, tags, comments and width. Pressing Enter to send waits until your input method has committed the text.
- Node gestures on phones: drag with one finger to pan the canvas; long-press a node to pick it up (with a vibration) and drag it to a new place, with the canvas scrolling when you reach an edge; tap a selected node to rename it; double-tap empty space to fit the whole map, and double-tap again to return to the previous view.
- After you delete nodes on a phone, an undo notice above the bottom bar shows how many nodes were deleted. Tapping “Undo” reverts only that deletion, then selects and scrolls to the restored nodes.
- On phones, the menus opened by long-pressing a node, empty space or a summary, and the link, icon, tag, note, comment, style, theme and image panels, are now bottom sheets; sheets with an input field sit right above the keyboard. The menus offer the same commands as the context menus on a computer.
- On phones, KMind no longer draws its own top bar: switching between map and outline, save status and the map list are in the view menu under “More” on the bottom bar. If saving fails, a notice stays above the bottom bar.
- On phones, the search field sits right above the keyboard with results listed upward, and closes after you tap a result.
- Phones work in landscape too: when the composer doesn't fit, it extends upward over the view header, and bottom sheets such as long-press menus can use the full height of the map area.
- The whiteboard can now be edited on phones, tablets and other touch devices: pinch to zoom and pan with two fingers, and long-press with one finger to open the menu. After you draw once with a stylus, pen mode turns on: the stylus draws and your finger pans, and the stylus eraser end erases. Whiteboard buttons have larger tap targets, the canvas moves out of the keyboard's way while you edit whiteboard text, and on phones whiteboard text and sticky notes are also edited in the bottom composer. Maps embedded in notes still only display the whiteboard.
- When a vault file is renamed or moved (including moving a whole folder), vault links to it in your KMind maps are updated, in open and closed maps alike, keeping subpaths such as headings, blocks and PDF pages. This follows Obsidian's “Automatically update internal links” setting: when it is on, links are updated automatically; when it is off, you are asked first. Maps being edited elsewhere or that fail to save are listed in a notice.
- [[Links]] and ![[embeds]] copied from Obsidian notes become vault links when pasted into nodes or the outline; ones that don't resolve to a file are kept as typed.

#### Fixes

- Pasting rich text from a web page or another editor into nodes, notes or the outline dropped links, formatting and paragraphs, leaving only plain text.
- Exporting or copying a whiteboard selection as PNG showed images as broken-image icons and dropped the fill of selected colored frames.
- After inserting a parent node, summaries attached to the wrapped nodes disappeared from the canvas and were later deleted when a node was moved; summaries now move with those nodes.
- Release dates in the update notes showed one day early in time zones west of UTC, such as the Americas.

#### Improvements

- The recovery tool now uses Obsidian's picker: you can choose a source from projects in the vault, hidden history checkpoints and conflict snapshots, or a file on your device. The recovered copy is saved to a new path in an existing vault folder and can no longer be saved directly outside the vault. It works the same on computers and phones.
- The margin for “Copy as image” in the node context menu is reduced from 80 to 24; whole-map exports and whiteboard selections are unchanged.
- On phones: the update notes and the plugin guide don't open on first install; the plugin settings hide keyboard and mouse options such as drag mode and scroll wheel; entries that only make sense on a computer, such as keyboard shortcuts and canvas interaction, are hidden, and split view is not offered. The values of these settings on your computers are not affected.

#### Other

- If several devices sync the same vault, update KMind Zen on all of them. The file format is unchanged, but devices still running an older version don't gain any new protections just because another device has the new one.
- On phones, the system Back button is handled by Obsidian; close KMind's bottom sheets and menus by tapping outside them or using the close button.

### 中文

#### 新增

- 支持 Obsidian 手机和平板（iOS、Android）：新建、打开、编辑导图并自动保存，历史、导出、[[ 补全、库内链接和笔记里的导图嵌入都可以用。
- 手机上改用底部操作栏，并避开 Obsidian 的浮动导航栏：没选中时是撤销、重做、搜索、白板、适配画布、缩略图和「更多」；选中节点后换成撤销、重做、同级、子级、折叠、属性和「更多」。只读时按钮置灰。平板和电脑上的布局不变。
- 手机上新建和改名在底部输入台里完成：输入行贴着键盘，上方是快捷键行；点 ⊕ 换成结构、格式、属性三页面板，可以插入公式、代码块、图片和链接，也能设置任务、填充色、图标、备注、标签、批注和宽度。回车发送时会等输入法的候选字上屏。
- 手机上的节点手势：单指拖动平移画布；长按拿起节点（有振动）后拖到新位置，拖到边缘时画布自动滚动；点已选中的节点直接改名；双击空白处适配整张导图，再双击回到原来的视角。
- 手机上删除节点后，底栏上方显示撤销提示，写明删了几个节点；点「撤销」只恢复这一次删除，并选中、定位到恢复的节点。
- 手机上长按节点、空白处或概要打开的菜单，以及链接、图标、标签、备注、批注、样式、主题、图片面板，都改成底部面板；有输入框的面板贴着键盘。菜单里的命令和电脑上的右键菜单一致。
- 手机上 KMind 不再画自己的顶部栏：导图和大纲切换、保存状态和导图列表都放进底栏「更多」打开的视图菜单；保存失败时底栏上方会一直提示。
- 手机上的搜索框贴着键盘，结果向上排列，点结果定位后自动收起。
- 手机横屏也能用：输入台放不下时向上越过视图标题栏展开，长按菜单等底部面板也能用上整个导图区的高度。
- 手机、平板等触屏设备上可以编辑白板：双指缩放和平移，单指长按打开菜单；用手写笔画过一次后进入笔模式，笔负责画、手指负责平移，笔尾可以当橡皮。白板按钮的点按区域加大，编辑白板文字时画布会避开键盘；手机上白板文字和便签也在底部输入台里编辑。笔记里嵌入的导图仍然只显示白板。
- 库内文件改名或移动后（包括移动整个文件夹），KMind 导图里指向它的库内链接随之更新，已打开和没打开的导图都会改，标题、块、PDF 页码等子路径保留。跟随 Obsidian 的「自动更新内部链接」设置：开着时自动更新，关着时先询问。正在别处编辑或写入失败的导图会列在提示里。
- 从 Obsidian 笔记复制的 [[链接]] 和 ![[嵌入]]，粘到节点或大纲里会变成库内链接；找不到对应文件的保留原文。

#### 修复

- 从网页或其它编辑器粘贴富文本到节点、备注和大纲时，链接、格式和分段被去掉，只剩纯文本。
- 白板选区导出或复制为 PNG 时，图片显示成破图图标，选中有色画框时丢了填色。
- 插入父节点后，挂在被包进去的节点上的概要会从画布上消失，之后移动节点时被删掉；现在概要跟着这些节点走。
- 更新提示里的版本发布日期，在美洲等西半球时区早一天。

#### 优化

- 恢复工具改用 Obsidian 的选择框：来源可以选库内的项目、隐藏的历史检查点和冲突快照，也可以选设备上的文件；恢复结果需要另存到库内已有文件夹下的新路径，不能再直接存到库外。电脑和手机用法相同。
- 节点右键「复制为图片」的边距从 80 缩小到 24；整图导出和白板选区不变。
- 手机上：第一次安装不弹更新提示和插件引导；插件设置隐藏拖动模式、滚轮等键盘鼠标选项；隐藏快捷键、画布交互等只对电脑有意义的入口，也不提供分屏视图。这些设置在电脑上的值不受影响。

#### 其它

- 多台设备同步同一个库时，建议所有设备都更新到这个版本。文件格式没有变化，但还在用旧版本的设备不会因为别的设备装了新版而获得新的保护。
- 手机上的系统返回键由 Obsidian 处理，KMind 的底部面板和菜单请点面板外的空白处或关闭键关闭。

## 0.37.0 - 2026-12-02

### English

#### New

- Update notes: after updating across several versions, the dialog shows “N updates since X” and lists every version you haven't seen, with major releases first and marked “Major”. A “Latest major update” card stays pinned at the top, so later minor releases no longer push it out of view. If you choose “Remind later”, the unread notes are still there next time.
- The first-run guide now has 8 steps: Welcome, Create a map (including note to map), Link notes, Embed a map in a note, View modes, Whiteboard, Zen mode, and Learn more. Demo animations come in Chinese and English and follow the interface language. It does not open automatically for existing users; run the command “KMind: Quick start guide”, or click “Open guide” under Quick start in the plugin settings.

#### Improvements

- When a map won't open, the error page and diagnostics now state the real reason, such as a file that failed to parse, the file's actual version, or a failed integrity check. Previously these cases were often reported as the same generic error.
- Sending diagnostics: diagnostics include the original error messages, file paths and folder listings. The entire project and the resources it references are attached by default; you can uncheck this. With an activated license, license details are included so we can contact you; without one, a contact email is required and is remembered only on this device.

### 中文

#### 新增

- 更新提示：一次跨过多个版本升级时，弹框显示“自 X 以来的 N 个更新”，把没看过的版本都列出来，重大更新排在前面并带“重大更新”标记。顶部固定一张“最近一次重大更新”卡片，不会再被之后的小版本挤掉。点“稍后提醒”后，这些内容下次还在。
- 首次安装引导改为 8 步：欢迎、新建导图（含笔记转导图）、链接笔记、把导图嵌进笔记、视图模式、白板、禅模式、继续了解。演示动图分中英两套，跟随界面语言。已经装过插件的用户不会自动弹出，可以运行命令「KMind：快速开始引导」，或在插件设置的「快速开始」里点「打开引导」。

#### 优化

- 导图打不开时，失败页和诊断写明真实原因，例如文件解析失败、文件实际的版本、完整性检查没有通过；以前这些情况常被笼统地归为同一种错误。
- 发送诊断时：诊断里包含原始报错、文件路径和目录列表；默认附带整个项目和它引用的资源，可以取消勾选；已激活授权时自动附带授权信息，方便我们联系你，没有授权时需要填写联系邮箱，邮箱只记在本机。

## 0.36.0 - 2026-11-28

### English

#### New

- Link notes from nodes: while editing node text, type [[ and pick a file from your vault, or go further to a heading or an existing block. Links to notes show the Obsidian icon.
- Links open inside Obsidian, in the current tab, a new tab, to the right, or below; hovering a link shows the page preview.
- Drag a note from the file list onto a node, or paste a copied Obsidian URL onto a selected node, to add a link to that node.
- Embed maps in notes: write ![[Map.kmindz]] and the map renders in reading view, live preview and hover preview; add |600x400 to set its size.
- Embeds are read-only: they never change the map and never take over editing. When the map is saved, the embed refreshes on its own.
- Embed just one branch or one submap: right-click a node, choose “Copy as note embed”, and paste it into a note.
- “Copy whole map as note embed” is available from a right-click on blank canvas, a right-click on a .kmindz file in the file list, a right-click on the map tab, the More options menu at the top right, and the command palette.
- Note to map: right-click a Markdown note in the file list, or run the command “Convert current note to a KMind map”. Headings and lists become nodes, body text becomes notes, [[links]] in the note become node links, and the root node links back to the original note. The new map is created next to the note, and the note itself is not changed.
- Node addresses: right-click a node and choose “Copy node link” to get an obsidian:// link that opens the map and jumps to that node.
- A new-map button in the left ribbon; map files now have their own icon.

#### Fixes

- In Zen mode, the collapsed whiteboard entry is now hidden along with the rest of the interface.

#### Improvements

- Copying a node link or a note embed still works when the map is read-only or being edited elsewhere.
- New maps are now created in Obsidian's “Default location for new notes” instead of always in the KMind/ folder.

#### Other

- All of the note linking features above are free.
- The map file format is unchanged: maps open and save both ways between this version and 0.35.0. Embeds in notes need 0.36.0 to render.
- When a linked note is renamed or moved, the link on the node does not update automatically; link it again.
- Map content does not yet appear in Obsidian's search, backlinks or graph view.

### 中文

#### 新增

- 节点链接笔记：编辑节点文字时输入 [[，从仓库里选文件，也可以选到某个标题或已有的块；链接带 Obsidian 图标。
- 链接在 Obsidian 里打开，可以选当前标签页、新标签页、右侧或下方；鼠标停在链接上会弹出页面预览。
- 把笔记从文件列表拖到节点上，或把复制的 Obsidian 链接粘贴到选中的节点上，都会给节点加一条链接。
- 笔记里嵌入导图：写 ![[导图.kmindz]]，阅读模式、实时预览和悬浮预览里都直接显示导图；加 |600x400 可以指定大小。
- 嵌入是只读的，不会改动导图，也不占用编辑权；导图保存后，嵌入自动刷新。
- 只嵌入一个分支或某张子图：右键节点选「复制为笔记嵌入」，再粘贴到笔记里。
- 「复制整张导图为笔记嵌入」的入口：画布空白处右键、文件列表里右键 .kmindz 文件、导图标签页右键、右上角更多选项、命令面板。
- 笔记转导图：在文件列表里右键 Markdown 笔记，或用命令「把当前笔记转成 KMind 导图」。标题和列表变成节点，正文变成备注，笔记里的 [[链接]] 变成节点链接，根节点带回到原笔记的链接；新导图建在笔记旁边，原笔记不改。
- 节点地址：右键节点选「复制节点链接」，得到一个 obsidian:// 链接，点它会打开导图并定位到这个节点。
- 左侧功能区新增新建导图按钮；导图文件有了自己的图标。

#### 修复

- 禅模式下，收起状态的白板入口现在一起隐藏。

#### 优化

- 只读或别处正在编辑时，仍然可以复制节点链接和笔记嵌入。
- 新建导图的位置改为跟随 Obsidian 设置里的「新建笔记的存放位置」，以前固定建在 KMind/ 目录。

#### 其它

- 以上笔记联动功能全部免费。
- 导图文件格式没有变化，和 0.35.0 互相打开、保存不受影响；笔记里的嵌入需要 0.36.0 才能显示。
- 被链接的笔记改名或移动后，节点上的链接不会自动更新，需要重新链接。
- 导图里的内容暂时不会出现在 Obsidian 的搜索、反向链接和关系图谱里。
## 0.35.0 - 2026-11-26

### English

#### New

- Whiteboard: on the same canvas as your mind map, handwrite notes (pen and highlighter, pressure-sensitive with a pen tablet or stylus), add sticky notes, draw rectangles, ellipses and diamonds, write text boxes, place images, and draw arrows.
- Whiteboard arrows can connect to mind map nodes and follow them when the nodes move; double-click an arrow to add a text label.
- Whiteboard shortcuts for flow: switch tools with a single key, lock a tool to keep drawing, press Tab to create the next sticky note, erase whole strokes, and have the style panel remember your last style.
- Copy a whiteboard selection as an image; exported images include whiteboard content.
- Project search finds text on the whiteboard, in sticky notes, shapes, text boxes and arrow labels.
- Copy a mind map branch and paste it onto the whiteboard as text.
- The whiteboard follows the light or dark mode of your theme, and highlighter strokes stay legible in dark mode.
- When a map fails to open, you can choose to send diagnostic information, or export a diagnostic package as a ZIP and pass it to us yourself.

#### Fixes

- After starting a relationship line, the first click on the target node now connects it (previously the first click only selected the node, and the next click added an extra line).
- Arrow keys combined with Alt, Shift, Ctrl or Cmd on the canvas now go to keyboard shortcuts instead of moving the selection: Alt+↑/↓ moves nodes and Alt+←/→ collapses or expands them.
- Fix some valid older map files (with legacy collaboration data, exported packages without an asset list, or large maps) being wrongly rejected when opening or importing them.
- Fix the map context menu extending beyond the canvas or being covered by the canvas toolbar; submenus no longer stay where they were when the menu is reopened.
- Fix content typed while a save was being written disappearing from both the editor and the file.
- Fix a file being wrongly locked for recovery when another pane took over editing after a failed save.
- Fix files being locked behind the safety check after a sync tool replaced them during a save or preview refresh; such files open normally after updating.
- Fix normal saves being mistaken for changes that need protection when Obsidian pre-read a file change.
- Plugin messages now follow the Obsidian interface language instead of the system language.

#### Improvements

- Raise the size limit for opening, restoring and migrating a single map file to 250 MiB.
- Files now store only the map content and no longer write legacy collaboration data: editing large maps is faster, files are smaller, and a map can no longer fail to open because of inconsistent internal collaboration data.
- Each save writes the file once with crash protection, and opening a map reads the file once; opening and browsing a map without editing no longer writes the file.
- Files whose legacy collaboration data is inconsistent, damaged or unreadable open from the map content with a notice; before the first save, the original file and its legacy collaboration data are backed up to history and pinned, so you can view or restore them.
- When the same file is open in several panes or pop-out windows, only one place can edit it; the others are read-only and refresh quietly after each save.
- When a file is changed elsewhere, it loads the new version if there are no unsaved edits; otherwise both versions are stored in history first, and then you can choose Reload, Overwrite or Save as copy.
- History cleanup now removes only automatic snapshots beyond the retention limit; manual checkpoints and pre-restore and pre-import snapshots are no longer deleted by mistake.
- Read-only, legacy data and similar notices now appear in a capsule at the top right of the editor.

#### Other

- Phones, tablets and other touch devices show whiteboard content but do not offer whiteboard editing.
- A whiteboard created by a newer version that this version cannot read opens read-only, and the other maps in the same project stay editable.
- Important: update KMind Zen on every device that syncs the same vault at the same time. Files saved by this version still open, edit and save in 0.34.0; but if a device running 0.34.0 has unsaved edits, its autosave overwrites what this version wrote, without warning. Automatic history snapshots made by this version are not shown in older versions.
- Map files no longer embed a preview image, so other tools show a fixed placeholder; to view a map as an image or move it to other software, use export.

### 中文

#### 新增

- 白板：在导图的同一张画布上手写批注（钢笔、荧光笔，用数位板或触控笔时有压感）、贴便签、画矩形 / 椭圆 / 菱形、写文字框、放图片、画箭头。
- 白板箭头可以连到导图节点，拖动节点时箭头跟着走；双击箭头可以加文字标签。
- 白板效率操作：单键切换工具、锁定工具连续画、Tab 连续新建便签、整笔橡皮、样式面板记住上次的样式。
- 白板选区可以复制为图片，导出图片时包含白板内容。
- 项目搜索可以搜到白板里的文字（便签、形状、文字框、箭头标签）。
- 复制导图分支，粘贴到白板上变成一段文字。
- 白板跟随主题明暗，深色模式下荧光笔依然清晰。
- 导图打不开时，可以自愿发送诊断信息，或把诊断包导出为 ZIP 再自己转交给我们。

#### 修复

- 开始画关联线后，第一次点目标节点就能连上（以前第一次只会选中，下一次点击会多连一条）。
- 画布上 Alt / Shift / Ctrl / Cmd + 方向键交给快捷键处理：Alt+↑/↓ 移动节点，Alt+←/→ 折叠或展开，不再被当成移动选中。
- 修复部分合法的旧导图文件（旧协作数据、缺资源清单的导出包、体积较大的导图）打开或导入时被误拦的问题。
- 修复导图右键菜单超出画布或被画布工具栏挡住的问题；关闭后再打开时，子菜单不再停在上次的位置。
- 修复保存写入期间输入的内容，会同时从界面和文件里消失的问题。
- 修复一次保存失败后，另一个面板接手编辑时文件被误判需要恢复而锁定的问题。
- 修复保存或刷新预览期间文件被同步工具替换后，文件被锁在安全检查里的问题；这类文件更新后能正常打开。
- 修复 Obsidian 预读文件变化时，把正常保存误判为需要保护的问题。
- 插件提示现在跟随 Obsidian 界面语言，不再跟随系统语言。

#### 优化

- 打开、恢复和迁移的单个导图文件上限提高到 250 MiB。
- 文件改为只保存导图正文，不再写入旧的协作数据：编辑大导图更快、文件更小，也不会再因为内部协作数据不一致而打不开。
- 保存只写一次文件并带崩溃保护，打开导图只读一次文件；只打开浏览、不编辑时不再写入文件。
- 旧协作数据不一致、损坏或读不出的文件，会按正文打开并给出提示；第一次保存前，原文件和旧协作数据会备份到历史并置顶，可以查看和恢复。
- 同一个文件开在多个面板或弹出窗口时，只有一处可以编辑，其余只读，并在每次保存后静默刷新。
- 文件在别处被修改时：没有未保存修改的直接载入新版本；有未保存修改的，先把两边版本存入历史，再让你选择重新加载、覆盖写入或另存为副本。
- 历史清理只删除超出保留数量的自动快照，手动检查点、恢复前和导入前的快照不再被误删。
- 只读、旧数据等提示移到编辑器右上角的胶囊里。

#### 其它

- 手机、平板等触屏设备只显示白板内容，不提供白板编辑。
- 由更新版本创建、当前版本读不懂的白板会以只读方式打开，同一项目里的其它导图照常编辑。
- 重要：同步同一个仓库的每台设备，请同时更新 KMind Zen。本版本保存的文件在 0.34.0 里仍能打开、编辑和保存；但如果 0.34.0 那台设备上有未保存的修改，它的自动保存会覆盖本版本写入的内容，而且不会提示。本版本生成的自动历史快照在旧版本里不显示。
- 导图文件里不再内嵌预览图，在其它工具里看到的是固定的占位图；需要当图片看或跨软件交换时，请用导出功能。

## 0.34.0 - 2026-09-27

### English

#### Fixes

- Fix delayed outline updates after expanding by level, undoing, or redoing, and inconsistent collapsed states across map, outline, and split views.
- Fix some node styles not refreshing promptly after switching between light and dark themes.
- Fix the context menu opening unexpectedly while panning the canvas with the right mouse button, and incorrect context menu behavior after dragging.
- Fix incorrect export dimensions, text wrapping, and clipping that could occur when a mind map tab is hidden or during consecutive exports.

#### Improvements

- Improve feedback for Copy as Image with image generation progress, copy success messages, and clipboard restriction notices.
- Show only the current platform's keyboard shortcuts in context menus to leave more room for menu labels.
- Adjust the size of the map, outline, and split view buttons to better fit the toolbar.

#### Other

- Add animated feature demos to the plugin README pages.

### 中文

#### 修复

- 修复大纲模式按层级展开、撤销和重做后显示未及时更新，以及导图、大纲、分屏之间折叠状态不一致的问题。
- 修复切换明暗主题后，部分节点样式未及时刷新的问题。
- 修复右键拖动画布时意外弹出菜单，以及拖动后右键菜单响应异常的问题。
- 修复导图标签页隐藏或连续导出时，可能出现的导出尺寸异常、文字换行和裁剪问题。

#### 优化

- 完善“复制为图片”的状态反馈，显示图片生成进度、复制成功及剪贴板受限提示。
- 右键菜单仅显示当前平台的快捷键提示，减少对菜单标题的挤占。
- 调整导图、大纲和分屏切换按钮的尺寸，使其与工具栏更协调。

#### 其它

- 插件说明页补充功能演示动图。

## 0.33.0 - 2026-09-17

### English

#### Fixes

- Fix a possible blank screen when saving an edited note or clicking outside to close it, on both desktop and mobile.

### 中文

#### 修复

- 修复编辑备注后，保存或点击外部关闭时可能导致界面白屏的问题，覆盖桌面端和移动端。

## 0.32.0 - 2026-09-16

### English

#### New

- Add horizontal and vertical timeline layouts.
- Add left- and right-facing fishbone layouts with support for multi-level nodes and summaries.

#### Fixes

- Fix layout settings such as compact density and node spacing not being restored correctly when reopening some mind maps.
- Fix layout density changes sometimes having no effect unless another option was selected first.
- Fix the keyboard editing accessory bar sometimes remaining visible after finishing note editing on mobile.
- Fix some older mind maps failing to open correctly because of legacy file and image validation metadata.
- Fix some older mind maps triggering a migration save when opened before any editing.
- Fix false save conflict reports that could occur when quickly closing, reopening, or switching submaps after saving.

#### Improvements

- Improve on-demand loading of image display resources to reduce unnecessary requests for off-screen nodes.
- Improve viewport adjustment during mobile editing to reduce obstruction of the content being edited by the soft keyboard and editing accessory bar.
- Improve import compatibility for some older mind map files to reduce incorrect blocking caused by legacy validation metadata.
- Improve original-file backup and resource compatibility handling when saving older mind maps for the first time.
- Improve save handoff when closing and reopening mind maps to prevent preview writes from the old session interfering with the new session.

### 中文

#### 新增

- 新增横向、纵向时间轴布局。
- 新增左右两种鱼骨图布局，支持多级节点和概要。

#### 修复

- 修复部分导图重新打开后，紧凑密度、节点间距等布局设置未正确恢复的问题。
- 修复部分情况下切换布局密度没有反应，需要先切换其他选项的问题。
- 修复移动端备注结束编辑后，键盘编辑附件栏可能残留的问题。
- 修复部分旧版导图因历史文件及图片校验信息而无法正常打开的问题。
- 修复部分旧导图仅打开、尚未编辑就触发迁移保存的问题。
- 修复导图保存后快速关闭、重开或切换子图时，可能误报保存冲突的问题。

#### 优化

- 优化图片显示资源的按需加载，减少屏外节点不必要的资源请求。
- 优化移动端编辑时的视口避让，减少软键盘和编辑附件栏遮挡正在编辑内容的情况。
- 改善部分旧版导图文件的导入兼容性，减少历史校验信息导致的误拦截。
- 完善旧版导图首次保存时的原件备份与资源兼容处理。
- 优化关闭与重新打开导图时的保存交接，避免旧会话的预览写入干扰新会话。

## 0.31.0 - 2026-09-14

### English

#### New

- Add a “WebView compatibility rendering” toggle to improve misaligned images, cloze content, and other node content on some mobile devices. Disabled by default. Access it from the toolbar below the mind map in mobile mode → WebView compatibility rendering.

### 中文

#### 新增

- 新增“WebView 兼容渲染”开关，用于改善部分移动设备中图片、挖空等节点内容的显示错位。默认关闭，入口：移动端模式下导图下方工具栏 → WebView 兼容渲染


## 0.30.0 - 2026-09-11

### English

#### New

- Add formula shortcuts: type or paste $...$ in node content and notes to create inline formulas, or use $$...$$ in a standalone paragraph to create block formulas.
- Provide a Backup & Recovery Toolkit at the bottom of the history panel to help export backup mind maps where possible when disk issues, sync issues, or other problems occur. Reminder: your data is invaluable—please back up your local knowledge base regularly.

#### Fixes

- Fix relationship lines not updating their preview in real time when adjusted by dragging.
- Fix selection loss and interaction issues that could occur when cancelling, switching, or closing the rich-text color picker.

#### Improvements

- Improve text and background color selection with a compact preset palette, options to clear colors, and access to more colors.
- Improve Chinese and English labels and hints for rich-text toolbars, node content, and note editing.

### 中文

#### 新增

- 支持公式快捷输入：在节点正文和备注中输入或粘贴 $...$ 转换为行内公式，独占段落的 $$...$$ 转换为块公式
- 历史版本面板底部提供“备份与恢复工具包”，在遇到磁盘、同步或其他问题时，帮助尽可能地导出导图备份。提示：数据无价，请定期备份本地知识库。

#### 修复

- 修复拖拽调整关联线时，线条未实时更新预览的问题。
- 修复富文本颜色选择器在取消、切换或关闭时可能出现的选区丢失与交互异常。

#### 优化

- 优化文字颜色和背景色选择，提供紧凑预设色板，支持清除颜色和选择更多颜色。
- 完善富文本工具栏、节点正文和备注编辑相关的中英文提示。


## 0.28.0 - 2026-08-28

### English

- Improve the visual presentation of save status and related interface feedback.
- Fix an issue where the canvas could become blank after expanding or collapsing nodes in a read-only map.
- Upgrade the core and continue performance improvements.
- Compatibility notice: This release upgrades the core in preparation for upcoming features. The file version of an existing map will be upgraded automatically when it is first edited and saved. After a map has been saved by this version, do not continue editing or saving it with an older plugin, as this may cause map save failures or other compatibility issues.

### 中文

- 优化保存状态等界面的视觉效果。
- 修复只读导图中展开或收缩节点后，画布可能变成空白的问题。
- 升级内核，继续优化性能。
- 兼容性提醒：由于本版本进行了内核升级以适配即将到来的新功能，本版本会在旧导图首次实际编辑并保存时自动升级文件版本。同一导图在新版本保存后，请不要再使用老版本插件继续编辑或保存，否则可能会出现导图保存失败等兼容性问题。

## 0.27.0 - 2026-08-12

### English

- Add cross-map and cross-host node copy and paste for single nodes, multi-selections, and complete node trees.
- Transfer node images, images in content and notes, embedded assets, and image icons into the target map's asset storage.
- Add failure-safe node cut with precise Undo; source nodes are removed only after a complete clipboard write.
- Provide readable rich text and plain text when copying to regular web pages and text editors.
- Validate and atomically import copied resources without leaving partial nodes or orphaned images after failure.
- Move desktop copy, cut, and save feedback into the top-right Zen/read-only mode capsule.
- Fix images disappearing after copying nodes to another map and the resulting target-map save failures.

### 中文

- 新增跨导图、跨端节点复制粘贴，支持单节点、多选节点及完整节点树。
- 节点图片、正文图片、备注图片、嵌入资源和图片图标会随节点写入目标导图资源存储。
- 新增失败安全且可精确撤销的节点剪切；只有完整写入剪贴板后才会删除源节点。
- 复制到普通网页和文本编辑器时提供可读的富文本或纯文本内容。
- 粘贴前完整校验并原子导入资源，失败后不留下不完整节点或孤立图片。
- 将桌面复制、剪切和保存反馈整合到右上角禅模式/只读模式胶囊。
- 修复带图片的节点复制到另一张导图后图片丢失，并可能导致目标导图保存失败的问题。

## 0.26.0 - 2026-08-11

### English

- Upgrade KaTeX to version 0.18.4.
- Add comprehensive formula autocomplete with around 1,022 completion candidates.
- Add case-sensitive formula completion and recognition for `\Gamma`, `\gamma`, and other commands and environments.
- Improve Tab navigation for multi-argument formulas, including Shift+Tab to return to the previous argument.
- Disable browser spell checking in formula inputs to prevent irrelevant spelling underlines on LaTeX commands.
- Improve visual feedback when dragging outline rows onto mind map nodes.

### 中文

- 升级 KaTeX 版本至 0.18.4。
- 新增更完善的公式自动补全，提供约 1022 个补全候选。
- 完善大小写敏感的公式补全与识别，例如 `\Gamma`、`\gamma`，以及其它命令和环境。
- 优化多参数公式的 Tab 导航，并支持使用 Shift+Tab 返回上一个参数。
- 关闭公式输入框的浏览器拼写检查，避免 LaTeX 命令出现无关的拼写波浪线。
- 优化大纲行拖拽到导图节点时的视觉交互效果。

## 0.25.0 - 2026-08-11

### English

- Add syntax hints and common syntax options to the formula editor.
- Add smart avoidance to the formula editor.
- Improve the responsiveness and feel of formula editing. If it still feels off, please keep the feedback coming—thank you!
- Improve formula syntax validation.
- Improve outline performance.
- Fix incorrect rendering of the not-equal sign in formulas.
- Update and upgrade the core as whiteboard feature development nears completion.
- Refactor the core for code quality and better performance.
- The standalone KMind Zen desktop app is now available on the Mac App Store. Search for "KMind Zen" to download it; signing in with a Founders Pass automatically unlocks the lifetime edition.

### 中文

- 公式编辑器新增语法提示与常用语法选项。
- 公式编辑器新增智能避让。
- 优化公式编辑器手感；如果仍有手感问题，请继续反馈，多谢～～
- 优化公式编辑语法检测。
- 优化大纲性能。
- 修复公式不等号渲染错误的问题。
- 更新并升级内核版本，白板功能开发已接近尾声。
- 内核质量性重构，优化性能。
- KMind Zen 独立客户端现已上架 Mac App Store，欢迎搜索 "KMind Zen" 下载体验；使用创始者通行证登录后可自动解锁永久版。

## 0.24.0 - 2026-07-16

### English

- Add image paste support to node content and outline rows, with drag-to-resize controls.
- Add image paste support to notes.
- Add drag-to-resize support for the notes popover.
- Improve outline editing so pressing Enter on a root row creates a child node instead of another root node.
- Keep the notes action buttons anchored to the bottom of the popover.
- Fix the notes Save button having no effect when clicked.

### 中文

- 新增节点正文与大纲行图片粘贴功能，支持拖拽调整图片大小。
- 新增备注区图片粘贴功能。
- 新增拖拽调节备注框大小。
- 优化大纲输入体验，在根节点按下 Enter 后默认创建子节点，而非新根节点。
- 优化备注悬浮窗布局，底部操作按钮始终贴底显示。
- 修复点击备注保存按钮没有响应的问题。

## 0.23.0 - 2026-07-13

### English

- Improve import handling with stricter filtering of invalid rich-text content.
- Improve import speed for large projects and preview refresh performance.
- Fix invalid node content preventing the outline from initializing.
- Fix the outline becoming unresponsive after expanding nodes.

### 中文

- 优化导入，更严格地过滤非法富文本内容。
- 优化大项目导入速度与预览图刷新性能。
- 修复非法节点内容导致大纲初始化失败的问题。
- 修复展开节点后大纲卡住的问题。

## 0.22.0 - 2026-07-08

### English

- Add the brace edge style for all current layouts.
- Add `.md`, `.opml`, `.txt`, and `.mm` (FreeMind) file import support.
- Add `.md`, `.opml`, `.mm`, and `.xmind` file export support.
- Remove the not-yet-adapted lecture export options.
- Update the core version to prepare for upcoming whiteboard elements.
- Improve core performance.

### 中文

- 新增大括号连线风格，当前的布局方式均可用。
- 新增 `.md`、`.opml`、`.txt`、`.mm` (FreeMind) 文件格式导入支持。
- 新增 `.md`、`.opml`、`.mm`、`.xmind` 文件格式导出支持。
- 移除暂未完全适配的知识讲义系列导出支持项。
- 升级内核版本，为即将到来的白板元素做准备。
- 优化内核性能。

## 0.21.0 - 2026-07-03

### English

- Add node drag alignment guides.
- Update the core version to prepare for upcoming whiteboard elements.

### 中文

- 新增节点拖拽对齐辅助线。
- 升级内核版本，为即将到来的白板元素做准备。

## 0.20.0 - 2026-06-29

### English

- Add a Wheel behavior setting under Canvas interaction.
- Support direct wheel zoom, wheel panning with `Ctrl/Cmd` wheel zoom, and disabled wheel zoom.
- In wheel panning mode, vertical wheel pans up/down, horizontal wheel or `Shift + vertical wheel` pans left/right, and `Ctrl/Cmd + wheel` zooms.
- Keep the default wheel behavior as direct zoom.

### 中文

- 在画布操作习惯中新增“滚轮行为”设置。
- 支持直接缩放、滚轮平移并按 `Ctrl/Cmd` 缩放、关闭滚轮缩放三种模式。
- 在滚轮平移模式下，纵向滚轮上下平移，横向滚轮或 `Shift + 纵向滚轮` 左右平移，`Ctrl/Cmd + 滚轮` 缩放。
- 默认滚轮行为仍保持直接缩放。

## 0.19.0 - 2026-06-28

### English

- Add Tree Up and Tree Down layouts.
- Add the minimal Ink Branch theme.
- Add the Branch Line edge style, now also available in Theme Designer.
- Update the core layout engine.

### 中文

- 新增布局：向上树状图 & 向下树状图。
- 新增简洁主题：墨线枝干。
- 新增连线风格：枝干线，该风格在主题设计器中也能用啦～
- 更新内核布局引擎。

## 0.18.0 - 2026-06-27

### English

- Add Add Parent to the node context menu and shortcut settings.
- Add Move Node Up and Move Node Down with `Alt/Option+Up` and `Alt/Option+Down`.
- Add Collapse and Expand shortcuts: `Alt/Option+Left` and `Alt/Option+Right`.
- Update the core version.

### 中文

- 新增节点右键菜单「添加父节点」与对应快捷键配置。
- 新增上移节点、下移节点功能，快捷键为 `Alt/Option+Up`、`Alt/Option+Down`。
- 新增收缩、展开节点快捷键：`Alt/Option+Left`、`Alt/Option+Right`。
- 更新内核版本。

## 0.17.1 - 2026-06-25

### English

- Fix official notices and tutorials failing to load in the Obsidian update dialog.

### 中文

- 修复 Obsidian 更新弹框中官方通知和教程内容加载失败的问题。

## 0.17.0 - 2026-06-25

### English

- Add the update dialog and official changelog so users can view the current release and past updates.
- Remove the plugin-side `Ctrl/Cmd+N` default shortcut to avoid overriding Obsidian or system new-item behavior.

### 中文

- 新增更新日志弹框与官网更新日志，支持查看本次更新内容和以往更新。
- 移除插件端 `Ctrl/Cmd+N` 默认快捷键，避免覆盖 Obsidian 或系统的新建行为。

## 0.16.0 - 2026-06-23

### English

- Rework node editing into true in-place editing, keeping the editing area inside the node body for a smoother and more stable experience.
- Improve editing interaction and performance, especially around first-line input, multi-line growth, zoom, and mixed text sizes.
- Fix edge cases where exported PNG or SVG files could clip node body text.
- Disable spell checking in node body editing, notes, and Outline mode to reduce browser or host writing-assistant interference.

### 中文

- 重构节点编辑体验，支持真正的原地编辑，编辑区保持在节点正文内部，交互更稳定顺滑。
- 优化首行输入、多行增长、缩放和混合字号等场景下的编辑交互与性能。
- 修复极端情况下导出 PNG 或 SVG 时节点正文被截断的问题。
- 关闭节点正文、备注和大纲编辑中的拼写检查，减少浏览器或宿主写作辅助对导图编辑的干扰。

## 0.15.0 - 2026-06-22

### English

- Add node width resize handles so node content width can be adjusted directly on the canvas.
- Improve edge-case node width measurement to prevent node content from being clipped in dense text, formula, inline code, and export scenarios.

### 中文

- 新增节点宽度拖拽手柄，可在画布中直接调整节点内容宽度。
- 优化极端内容下的节点宽度测量，减少密集文本、公式、inline code 和导出场景中的节点内容裁剪问题。

## 0.14.1 - 2026-06-22

### English

- Align the Obsidian Outline and Split row controls with the web app by removing the host button background and inset shadows.
- Fix Outline row context menus inside Obsidian so they open next to the row instead of drifting to the far right.

### 中文

- 对齐 Obsidian 大纲 / 分屏行控件与 WebApp 视觉，移除宿主按钮样式带来的白色背景和内阴影。
- 修复 Obsidian 大纲行右键菜单定位，菜单会贴近当前行打开，不再偏到很右侧。

## 0.14.0 - 2026-06-20

### English

- Add Outline and Split modes alongside the map view.
- Edit the same mind map as a continuous outline while keeping selection, rich text, summaries, icons, and shortcuts synchronized with the map.
- Drag nodes between the map and outline in Split mode, including outline-to-map and map-to-outline moves.

### 中文

- 新增大纲与分屏模式，可在导图、大纲、分屏之间切换。
- 同一份导图可在连续大纲中编辑，选中、富文本、概要、图标和快捷键与导图保持同步。
- 分屏模式支持导图节点与大纲双向拖拽，可从大纲拖到导图，也可从导图拖回大纲。

## 0.13.0 - 2026-06-14

### English

- Improve the node relationship line editor and smart avoidance behavior.
- Add three relationship line types: straight, orthogonal, and rounded orthogonal.

### 中文

- 优化 节点关联线 编辑器，优化智能避让功能。
- 新增三种关联线类型：直线，正交连线，圆角正交连线。

## 0.12.1 - 2026-06-12

### English

- Fix the Todo context-menu shortcut hint.

### 中文

- 修复待办右键菜单快捷键提示。

## 0.12.0 - 2026-06-12

### English

- Add right-click actions to expand a node or the current map to 1-6 levels.
- Add quick expand/collapse actions for node subtrees and the current map.
- Keep the current-map menu switching between collapse and expand after the map is collapsed.

### 中文

- 新增右键按层级展开，可将节点或当前导图展开到 1-6 层。
- 新增节点子树和当前导图的快速展开 / 收起入口。
- 当前导图收起后，右键菜单会自动切换为展开当前导图。

## 0.11.2 - 2026-06-04

### English

- Update the marketplace manifest description

### 中文

- 更新插件市场 manifest 描述

## 0.11.1 - 2026-06-03

### English

- Improve Obsidian plugin copy.
- Improve quick-start and marketplace-facing guidance.
- Polish interaction copy and plugin presentation details.

### 中文

- 优化 Obsidian 插件文案。
- 优化快速上手和插件市场展示说明。
- 打磨交互文案和插件展示细节。

## 0.11.0 - 2026-05-21

### English

- Add a canvas drag habit setting with Pan-first and Select-first modes.
- In Select-first mode, drag blank map space to marquee-select and hold Space while dragging to pan.
- Keep Space reserved for canvas navigation so custom shortcuts do not interfere with panning.

### 中文

- 新增画布拖拽习惯设置，可在平移优先和选择优先之间切换。
- 选择优先模式下，导图空白处左键拖拽框选，按 Space + 左键拖拽平移画布。
- Space 会保留给画布导航使用，避免自定义快捷键影响平移操作。

## 0.10.0 - 2026-05-21

### English

- Add automatic image compression for inserted images in the plugin, enabled by default.
- Add direct node-image resizing.
- Add drag-and-drop node-image positioning across top, bottom, left, and right slots.

### 中文

- 插件端新增插入图片自动压缩配置，默认开启。
- 节点图片新增直接拖动调整大小。
- 节点图片支持拖拽到上、下、左、右方位。

## 0.9.1 - 2026-05-20

### English

- Improve dark-mode editing for nodes and rich-text notes.
- Improve dark-mode adaptation for rich-text toolbar dropdowns, link/cloze/slash/formula popovers, and context-menu scrollbars.
- Improve dark-mode adaptation for relationship-line creation and format-painter cursor-following hints.

### 中文

- 优化 dark 模式下的节点编辑和富文本备注编辑体验。
- 优化富文本工具栏下拉、链接 / 挖空 / 斜杠 / 公式浮层和右键菜单滚动条的 dark 适配。
- 优化关联线添加和格式刷的鼠标跟随提示的 dark 适配。

## 0.9.0 - 2026-05-18

### English

- Improve summary node localization and interaction details.
- Add bulk node dragging: after multi-selecting nodes, drag any selected node to move them together.
- Add automatic node centering when a map is first created.

### 中文

- 优化概要节点 i18n 和交互细节。
- 新增批量节点拖拽：多选节点后，按住任意已选中节点即可整体移动。
- 新增初次创建导图时，节点自动居中的功能。

## 0.8.0 - 2026-05-18

### English

- Improve relationship line editing and interactions, with new dashed and dotted line styles.
- Add relationship line color configuration for clearer cross-branch structure.
- Add project-level relationship line settings so maps can keep a consistent relationship style.
- Add relationship line support for summaries.

### 中文

- 优化关联线功能与交互，新增虚线 / 点线样式选择。
- 新增关联线颜色配置，让跨分支关系表达更清晰。
- 新增项目级别关联线配置，便于整张导图保持统一的关联线风格。
- 为概要新增关联线支持。

## 0.7.0 - 2026-05-17

### English

- Add polished PNG export with the currently available clean window frame style.
- Add PNG clarity options in the export dialog so exported images can balance size and sharpness.
- Improve the canvas and node "Copy as image" context menu with visual style previews for original and window-framed images.
- Improve context-menu submenu hover tolerance.

### 中文

- 普通 PNG 导出新增图片美化能力，当前开放简洁窗口外框风格。
- 导出弹窗新增 PNG 清晰度选择，可在文件体积和图片清晰度之间按需取舍。
- 画布和节点右键“复制为图片”升级为带预览的样式选择，支持原图和窗口外框图片。
- 优化右键菜单二级菜单的悬停宽限。

## 0.6.0 - 2026-05-15

### English

- Design and save local KMind Zen themes directly inside the Obsidian plugin.
- Import and export `.kmind-theme.json` packages for offline theme sharing.
- Apply local themes from the map theme popover after saving or importing them.
- Use compact, default, and relaxed project density presets to adjust map spacing quickly.
- Upgrade the shared KMind core to 0.5.0, improve performance, fix theme spacing isolation, and improve core-layout vertical spacing stability.

### 中文

- 可以直接在 Obsidian 插件中设计并保存本地 KMind Zen 主题。
- 支持导入 / 导出 `.kmind-theme.json` 离线主题分享包。
- 保存或导入本地主题后，可以从导图内主题 Popover 应用到当前项目。
- 项目设置新增紧凑、默认、舒展三档密度预设，用于快速调整导图间距。
- 更新内核至 0.5.0，优化性能，修复主题间距隔离问题，并优化内核布局的纵向间距稳定性。

## 0.5.0 - 2026-05-09

### English

- Add shortcut customization in the Obsidian plugin settings, scoped to KMind Zen views.
- Add a rich-text shortcut reference for node text, notes, and comments.
- Show the current shortcut next to supported context-menu actions, including custom bindings.
- Add more default shortcuts for notes, comments, zoom reset, submaps, and common copy/paste actions.

### 中文

- 新增 Obsidian 插件快捷键配置，并且只作用于 KMind Zen 视图。
- 快捷键面板新增富文本快捷键提示，覆盖节点正文、备注和批注编辑。
- 右键菜单会在对应操作旁显示当前真实快捷键，包括用户自定义后的快捷键。
- 补齐备注、批注、重置缩放、子导图和常用复制粘贴操作的默认快捷键。

## 0.4.1 - 2026-05-08

### English

- Upgrade the shared KMind core to 0.4.0.
- Improve the large-map editing experience, including smoother viewing, zooming, and rendering in the Obsidian view.
- Align the Obsidian plugin with the latest web and SiYuan performance improvements.

### 中文

- 将共享 KMind 内核升级到 0.4.0。
- 优化大图编辑体验，导图较大时浏览、缩放和渲染更顺滑。
- 与 WebApp、思源插件同步最新性能优化。

## 0.4.0 - 2026-05-03

### English

- Redesign the Project Popover with visual layout cards, light/dark theme previews, rainbow edge settings, and background color presets plus custom color input.
- Redesign the root-node theme switching popover with visual layout, theme, and edge route previews, making layout and line style changes easier to compare before applying.
- Localize layout, theme, and edge route display names across the Obsidian plugin UI.
- Upgrade the shared KMind core to 0.3.0.

### 中文

- 重构 Project Popover，改为可视化布局卡片、明暗主题预览、彩虹连线设置、背景色预设和自定义颜色输入。
- 重构根节点“切换主题”Popover，用可视化卡片展示布局、主题和连线路由，方便用户在应用前比较效果。
- 为 Obsidian 插件界面补齐布局、主题和连线路由的本地化展示名。
- 将共享 KMind 内核升级到 0.3.0。

## 0.3.1 - 2026-05-02

### English

- Fix node context menu behavior after multi-selecting nodes: right-clicking an already selected node now keeps the full multi-selection highlighted.
- Make node context menu actions use the node that was right-clicked as their explicit target, including copy, todo, submap, expand, and collapse actions.
- Keep delete behavior aligned with multi-selection, so deleting from the node context menu still deletes the selected node group.

### 中文

- 修复多选节点后的右键菜单行为：右键某个已选节点时，其它已选节点会继续保持选中态。
- 节点右键菜单现在会以被右键的节点作为明确目标，覆盖复制、待办、子导图、展开和折叠等操作。
- 保持删除行为与多选语义一致，从节点右键菜单删除时仍会删除当前选中的节点组。

## 0.3.0 - 2026-04-29

### English

- Add XMind file import support through the shared KMind import flow.
- Support modern `.xmind` files with `content.json`, including topic trees, free topics, multi-sheet projects, notes, labels, hyperlinks, images, relationships, and summaries.
- Report unsupported XMind features before import, and fail clearly for legacy XML, encrypted files, or unsupported zip compression.

### 中文

- 通过共享 KMind 导入流程新增 XMind 文件导入支持。
- 支持现代 `.xmind` 文件中的 `content.json`，包括主题树、自由主题、多画布项目、备注、标签、超链接、图片、关联线和概要。
- 导入前提示暂不支持的 XMind 特性；旧版 XML、加密文件或不支持的 zip 压缩方式会明确失败。

## 0.2.0 - 2026-04-29

### English

- Upgrade the shared KMind core to 0.2.0.
- Fix chemical equation rendering in extreme cases, including mhchem labels that contain CJK text.

### 中文

- 将共享 KMind 内核升级到 0.2.0。
- 修复极端情况下的化学方程式渲染问题，包括 mhchem 条件标签中包含中文时的显示异常。

## 0.1.0 - 2026-03-24

- Prepare the initial Obsidian plugin release for community review.
- Add a release-only publishing flow for `manifest.json`, `versions.json`, `README.md`, `CHANGELOG.md`, `LICENSE`, Git tag, and GitHub Release assets.
- Align the plugin production build with `https://kmind.app` and the production signing public key flow.
- Add marketplace review disclosures for licensing, network use, local storage, and vault file access.
- Mark the current submission as desktop-only.
