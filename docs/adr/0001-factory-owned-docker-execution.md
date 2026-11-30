# Own Factory's Docker execution boundary without Sandcastle compatibility

Factory will own a focused Docker execution component for its batch-first architecture rather than preserve Sandcastle-backed execution or introduce a compatibility adapter. Factory already owns batch orchestration and directly executes candidate commands through Docker; reproducing the old integrated runner would retain complexity that the operator explicitly does not need.

Project-specific images remain supported, while Factory owns execution and isolation policy. YAML-defined workflow stages and no-mistakes integration are separate future work. This decision authorizes planning, not implementation or deployment; host-platform support, environment topology, provisioning and lifecycle contracts remain open in the implementation plan. Removing compatibility does not authorize deletion of existing user work or evidence.
