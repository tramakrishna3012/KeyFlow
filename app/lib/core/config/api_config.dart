/// Build-time endpoint configuration.
///
/// Override per build without code changes:
///   flutter run --dart-define=KEYFLOW_API_BASE=https://api.example.com/api/v1 \
///               --dart-define=KEYFLOW_TRANSLATE_RELAY=https://relay.example.com/translate
class ApiConfig {
  const ApiConfig._();

  /// Base URL of the KeyFlow REST API (no trailing slash).
  static const String apiBase = String.fromEnvironment(
    'KEYFLOW_API_BASE',
    defaultValue: 'https://keyflow-dnsd.onrender.com/api/v1',
  );

  /// Translation relay endpoint (see `relay/`). Defaults to a local relay for development.
  static const String translateRelay = String.fromEnvironment(
    'KEYFLOW_TRANSLATE_RELAY',
    defaultValue: 'http://localhost:3000/translate',
  );

  /// Batch upload endpoint for captured activity.
  static Uri get activityBatch => Uri.parse('$apiBase/activity/batch');
}
