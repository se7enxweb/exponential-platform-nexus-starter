<?php

// This file is auto-generated and is for apps only. Bundles SHOULD NOT rely on its content.

namespace Symfony\Component\DependencyInjection\Loader\Configurator;

use Symfony\Component\Config\Loader\ParamConfigurator as Param;

/**
 * This class provides array-shapes for configuring the services and bundles of an application.
 *
 * Services declared with the config() method below are autowired and autoconfigured by default.
 *
 * This is for apps only. Bundles SHOULD NOT use it.
 *
 * Example:
 *
 *     ```php
 *     // config/services.php
 *     namespace Symfony\Component\DependencyInjection\Loader\Configurator;
 *
 *     return App::config([
 *         'services' => [
 *             'App\\' => [
 *                 'resource' => '../src/',
 *             ],
 *         ],
 *     ]);
 *     ```
 *
 * @psalm-type ImportsConfig = list<string|array{
 *     resource: string,
 *     type?: string|null,
 *     ignore_errors?: bool|'not_found',
 * }>
 * @psalm-type ParametersConfig = array<string, scalar|\UnitEnum|array<scalar|\UnitEnum|array<mixed>|Param|null>|Param|null>
 * @psalm-type ArgumentsType = list<mixed>|array<string, mixed>
 * @psalm-type CallType = array<string, ArgumentsType>|array{0:string, 1?:ArgumentsType, 2?:bool}|array{method:string, arguments?:ArgumentsType, returns_clone?:bool}
 * @psalm-type TagsType = list<string|array<string, array<string, mixed>>> // arrays inside the list must have only one element, with the tag name as the key
 * @psalm-type CallbackType = string|array{0:string|ReferenceConfigurator,1:string}|\Closure|ReferenceConfigurator|ExpressionConfigurator
 * @psalm-type DeprecationType = array{package: string, version: string, message?: string}
 * @psalm-type DefaultsType = array{
 *     public?: bool,
 *     tags?: TagsType,
 *     resource_tags?: TagsType,
 *     autowire?: bool,
 *     autoconfigure?: bool,
 *     bind?: array<string, mixed>,
 * }
 * @psalm-type InstanceofType = array{
 *     shared?: bool,
 *     lazy?: bool|string,
 *     public?: bool,
 *     factory?: CallbackType,
 *     properties?: array<string, mixed>,
 *     configurator?: CallbackType,
 *     calls?: list<CallType>,
 *     tags?: TagsType,
 *     resource_tags?: TagsType,
 *     autowire?: bool,
 *     bind?: array<string, mixed>,
 *     constructor?: string,
 * }
 * @psalm-type DefinitionType = array{
 *     class?: string,
 *     file?: string,
 *     parent?: string,
 *     shared?: bool,
 *     synthetic?: bool,
 *     lazy?: bool|string,
 *     public?: bool,
 *     abstract?: bool,
 *     deprecated?: DeprecationType,
 *     factory?: CallbackType,
 *     configurator?: CallbackType,
 *     arguments?: ArgumentsType,
 *     properties?: array<string, mixed>,
 *     calls?: list<CallType>,
 *     tags?: TagsType,
 *     resource_tags?: TagsType,
 *     decorates?: string,
 *     decorates_tag?: string,
 *     decoration_within?: string|list<string>,
 *     decoration_around?: string|list<string>,
 *     decoration_inner_name?: string,
 *     decoration_priority?: int,
 *     decoration_on_invalid?: 'exception'|'ignore'|null,
 *     autowire?: bool,
 *     autoconfigure?: bool,
 *     bind?: array<string, mixed>,
 *     constructor?: string,
 *     from_callable?: CallbackType,
 * }
 * @psalm-type AliasType = string|array{
 *     alias: string,
 *     public?: bool,
 *     deprecated?: DeprecationType,
 * }
 * @psalm-type PrototypeType = array{
 *     resource: string,
 *     namespace?: string,
 *     exclude?: string|list<string>,
 *     parent?: string,
 *     shared?: bool,
 *     lazy?: bool|string,
 *     public?: bool,
 *     abstract?: bool,
 *     deprecated?: DeprecationType,
 *     factory?: CallbackType,
 *     arguments?: ArgumentsType,
 *     properties?: array<string, mixed>,
 *     configurator?: CallbackType,
 *     calls?: list<CallType>,
 *     tags?: TagsType,
 *     resource_tags?: TagsType,
 *     autowire?: bool,
 *     autoconfigure?: bool,
 *     bind?: array<string, mixed>,
 *     constructor?: string,
 * }
 * @psalm-type StackType = array{
 *     stack: list<DefinitionType|AliasType|PrototypeType|array<class-string, ArgumentsType|null>>,
 *     public?: bool,
 *     deprecated?: DeprecationType,
 *     decorates?: string,
 *     decorates_tag?: string,
 *     decoration_within?: string|list<string>,
 *     decoration_around?: string|list<string>,
 *     decoration_inner_name?: string,
 *     decoration_priority?: int,
 *     decoration_on_invalid?: 'exception'|'ignore'|null,
 * }
 * @psalm-type ServicesConfig = array{
 *     _defaults?: DefaultsType,
 *     _instanceof?: array<class-string, InstanceofType>,
 *     ...<string, DefinitionType|AliasType|PrototypeType|StackType|ArgumentsType|null>
 * }
 * @psalm-type ExtensionType = array<mixed>|scalar|\UnitEnum|Param|null
 * @psalm-type RouterConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: false
 *     resource?: scalar|Param|null, // Default: null
 *     type?: scalar|Param|null,
 *     default_uri?: scalar|Param|null, // The default URI used to generate URLs in a non-HTTP context. // Default: null
 *     http_port?: scalar|Param|null, // Default: 80
 *     https_port?: scalar|Param|null, // Default: 443
 *     strict_requirements?: scalar|Param|null, // Set to true to throw an exception when a parameter does not match the requirements. Set to false to disable exceptions when a parameter does not match the requirements (and return null instead). Set to null to disable parameter checks against requirements. Defaults to true in debug mode and to null otherwise.
 *     utf8?: bool|Param, // Resolved at compile time // Default: true
 * }
 * @psalm-type CacheConfig = array{
 *     prefix_seed?: scalar|Param|null, // Used to namespace cache keys when using several apps with the same shared backend. // Resolved at compile time // Default: "_%kernel.project_dir%.%kernel.container_class%"
 *     app?: scalar|Param|null, // App related cache pools configuration. Cannot be combined with "default_provider". // Resolved at compile time // Default: "cache.adapter.filesystem"
 *     system?: scalar|Param|null, // System related cache pools configuration. // Resolved at compile time // Default: "cache.adapter.system"
 *     directory?: scalar|Param|null, // Default: "%kernel.share_dir%/pools/app"
 *     default_provider?: scalar|Param|null, // DSN of the backend to use for "cache.app"; the adapter is deduced from it. Replaces "app", which cannot be set alongside it.
 *     default_psr6_provider?: scalar|Param|null,
 *     default_redis_provider?: scalar|Param|null, // Default: "redis://localhost"
 *     default_valkey_provider?: scalar|Param|null, // Default: "valkey://localhost"
 *     default_memcached_provider?: scalar|Param|null, // Default: "memcached://localhost"
 *     default_doctrine_dbal_provider?: scalar|Param|null, // Default: "database_connection"
 *     default_pdo_provider?: scalar|Param|null, // Default: null
 *     default_mongodb_provider?: scalar|Param|null, // Default: "mongodb://localhost/app"
 *     pools?: array<array{ // Default: []
 *         adapters?: Param|string|list<scalar|Param|null>,
 *         tags?: scalar|Param|null, // Resolved at compile time // Default: null
 *         public?: bool|Param, // Resolved at compile time // Default: false
 *         default_lifetime?: scalar|Param|null, // Default lifetime of the pool.
 *         provider?: scalar|Param|null, // Overwrite the setting from the default provider for this adapter.
 *         early_expiration_message_bus?: scalar|Param|null, // Resolved at compile time
 *         clearer?: scalar|Param|null, // Resolved at compile time
 *         marshaller?: scalar|Param|null, // The marshaller service to use for this pool. // Resolved at compile time
 *     }>,
 * }
 * @psalm-type AssetConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     strict_mode?: bool|Param, // Throw an exception if an entry is missing from the manifest.json. // Resolved at compile time // Default: false
 *     version_strategy?: scalar|Param|null, // Resolved at compile time // Default: null
 *     version?: scalar|Param|null, // Default: null
 *     version_format?: scalar|Param|null, // Default: "%%s?%%s"
 *     json_manifest_path?: scalar|Param|null, // Default: null
 *     base_path?: scalar|Param|null, // Default: ""
 *     base_urls?: Param|string|list<scalar|Param|null>,
 *     packages?: array<array{ // Default: []
 *         strict_mode?: bool|Param, // Throw an exception if an entry is missing from the manifest.json. // Resolved at compile time // Default: false
 *         version_strategy?: scalar|Param|null, // Resolved at compile time // Default: null
 *         version?: scalar|Param|null,
 *         version_format?: scalar|Param|null, // Default: null
 *         json_manifest_path?: scalar|Param|null, // Default: null
 *         base_path?: scalar|Param|null, // Default: ""
 *         base_urls?: Param|string|list<scalar|Param|null>,
 *     }>,
 * }
 * @psalm-type SerializerConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     enable_attributes?: bool|Param, // Resolved at compile time // Default: true
 *     name_converter?: scalar|Param|null, // Resolved at compile time
 *     circular_reference_handler?: scalar|Param|null, // Resolved at compile time
 *     max_depth_handler?: scalar|Param|null, // Resolved at compile time
 *     mapping?: array{
 *         paths?: list<scalar|Param|null>,
 *     },
 *     default_context?: array<mixed>,
 *     named_serializers?: array<array{ // Default: []
 *         name_converter?: scalar|Param|null, // Resolved at compile time
 *         default_context?: array<mixed>,
 *         include_built_in_normalizers?: bool|Param, // Whether to include the built-in normalizers // Resolved at compile time // Default: true
 *         include_built_in_encoders?: bool|Param, // Whether to include the built-in encoders // Resolved at compile time // Default: true
 *     }>,
 * }
 * @psalm-type ValidationConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     enable_attributes?: bool|Param, // Resolved at compile time // Default: true
 *     static_method?: Param|string|list<scalar|Param|null>,
 *     translation_domain?: scalar|Param|null, // Default: "validators"
 *     email_validation_mode?: "html5"|"html5-allow-no-tld"|"strict"|Param, // Default: "html5"
 *     mapping?: array{
 *         paths?: list<scalar|Param|null>,
 *     },
 *     not_compromised_password?: bool|array{
 *         enabled?: bool|Param|null, // When disabled, compromised passwords will be accepted as valid. Defaults to false when "framework.test" is enabled, to true otherwise. // Resolved at compile time // Default: null
 *         endpoint?: scalar|Param|null, // API endpoint for the NotCompromisedPassword Validator. // Default: null
 *     },
 *     disable_translation?: bool|Param, // Resolved at compile time // Default: false
 *     property_metadata_existence_check?: bool|Param, // When enabled, validateProperty() and validatePropertyValue() throw an exception if no metadata is found for the given property. // Resolved at compile time // Default: false
 *     auto_mapping?: array<array{ // Default: []
 *         services?: list<scalar|Param|null>,
 *     }>,
 * }
 * @psalm-type TranslationConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     fallbacks?: Param|string|list<scalar|Param|null>,
 *     logging?: bool|Param, // Resolved at compile time // Default: false
 *     formatter?: scalar|Param|null, // Resolved at compile time // Default: "translator.formatter.default"
 *     cache_dir?: scalar|Param|null, // Default: "%kernel.cache_dir%/translations"
 *     default_path?: scalar|Param|null, // The default path used to load translations. // Resolved at compile time // Default: "%kernel.project_dir%/translations"
 *     paths?: list<scalar|Param|null>,
 *     pseudo_localization?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         accents?: bool|Param, // Default: true
 *         expansion_factor?: float|Param, // Default: 1.0
 *         brackets?: bool|Param, // Default: true
 *         parse_html?: bool|Param, // Default: false
 *         localizable_html_attributes?: list<scalar|Param|null>,
 *     },
 *     providers?: array<array{ // Default: []
 *         dsn?: scalar|Param|null,
 *         domains?: array<scalar|Param|null>,
 *         locales?: list<scalar|Param|null>,
 *     }>,
 *     globals?: array<Param|int|string|array{ // Default: []
 *         value?: mixed,
 *         message?: string|Param,
 *         parameters?: array<scalar|Param|null>,
 *         domain?: string|Param,
 *         ...<string, mixed>
 *     }>,
 * }
 * @psalm-type WebLinkConfig = bool|array{ // Web links configuration
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 * }
 * @psalm-type LockConfig = Param|bool|string|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     resources?: Param|string|array<Param|string|list<mixed>>,
 * }
 * @psalm-type MessengerConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     routing?: array<Param|string|list<scalar|Param|null>>,
 *     serializer?: array{
 *         default_serializer?: scalar|Param|null, // Service id to use as the default serializer for the transports. // Resolved at compile time // Default: "messenger.transport.native_php_serializer"
 *         signing_secret?: Param|string|list<scalar|Param|null>,
 *         symfony_serializer?: array{
 *             service?: scalar|Param|null, // Service id of the Symfony serializer behind the messenger.transport.symfony_serializer service, e.g. "serializer.api" for the named serializer "api". // Resolved at compile time // Default: null
 *             format?: scalar|Param|null, // Serialization format for the messenger.transport.symfony_serializer service (which is not the serializer used by default). // Default: "json"
 *             context?: array<mixed>,
 *         },
 *     },
 *     transports?: array<Param|string|array{ // Default: []
 *         dsn?: scalar|Param|null,
 *         serializer?: scalar|Param|null, // Service id of a custom serializer to use. // Resolved at compile time // Default: null
 *         sign?: bool|Param, // Whether to sign every message sent to this transport with its trust level, and to refuse any message received from it that is unsigned, or signed as unverified when this is not a failure transport. Handlers with the "sign" option require it on the transports their messages come from. // Resolved at compile time // Default: false
 *         claim_check?: array{
 *             cache_pool?: scalar|Param|null, // Service id of the dedicated cache pool used to store claims. Pools declared under "framework.cache.pools" must define a "default_lifetime". // Resolved at compile time
 *             max_size?: int|Param, // Maximum encoded message size in bytes before using a claim check.
 *         },
 *         options?: array<mixed>,
 *         failure_transport?: scalar|Param|null, // Transport name to send failed messages to (after all retries have failed). // Resolved at compile time // Default: null
 *         outbox?: scalar|Param|null, // Name or DSN of the transport that stores the messages inside the current database transaction; consume that transport to forward them to this one. A value that is not the name of a configured transport is a DSN, used to create the "orders.outbox" transport for an "orders" transport. // Default: null
 *         inbox?: bool|array{ // Records the handled messages in a database table, in the transaction of their handlers, so that a redelivered message is not handled twice. Needs the "identity_stamps" option and a middleware that runs the handlers in a transaction.
 *             enabled?: bool|Param, // Resolved at compile time // Default: false
 *             connection?: scalar|Param|null, // Name of the Doctrine DBAL connection of that transaction, the default connection when not set. // Resolved at compile time // Default: null
 *             table_name?: scalar|Param|null, // Default: "messenger_inbox"
 *             retention?: int|Param, // Number of seconds a record is kept, which must exceed the time the transport can take to redeliver a message. // Default: 604800
 *         },
 *         retry_strategy?: Param|string|array{
 *             service?: scalar|Param|null, // Service id to override the retry strategy entirely. // Resolved at compile time // Default: null
 *             max_retries?: int|Param, // Default: 3
 *             delay?: int|Param, // Time in ms to delay (or the initial value when multiplier is used). // Default: 1000
 *             multiplier?: float|Param, // If greater than 1, delay will grow exponentially for each retry: this delay = (delay * (multiple ^ retries)). // Default: 2
 *             max_delay?: int|Param, // Max time in ms that a retry should ever be delayed (0 = infinite). // Default: 0
 *             jitter?: float|Param, // Randomness to apply to the delay (between 0 and 1). // Default: 0.1
 *         },
 *         cooldown_strategy?: Param|bool|string|array{ // Stops consuming this transport for a while after its messages fail. With the default strategy, each worker counts its own failures.
 *             enabled?: bool|Param, // Resolved at compile time // Default: false
 *             service?: scalar|Param|null, // Service id to override the cooldown strategy entirely. // Resolved at compile time // Default: null
 *             failure_threshold?: int|Param, // Number of failures in a row that start a cooldown. // Default: 5
 *             delay?: int|Param, // Duration in ms of the first cooldown (or the initial value when multiplier is used). // Default: 1000
 *             multiplier?: float|Param, // If greater than 1, the cooldown will grow exponentially for each further failure in a row: this delay = (delay * (multiplier ^ (failures - failure_threshold))). // Default: 2
 *             max_delay?: int|Param, // Max duration in ms of a cooldown (0 = infinite). // Default: 60000
 *             jitter?: float|Param, // Randomness to apply to the duration (between 0 and 1). // Default: 0.1
 *         },
 *         rate_limiter?: scalar|Param|null, // Rate limiter name to use when processing messages. // Resolved at compile time // Default: null
 *         priority?: int|Param, // Order in which "messenger:consume --all" consumes this transport, higher comes first. // Resolved at compile time // Default: 0
 *     }>,
 *     failure_transport?: scalar|Param|null, // Transport name to send failed messages to (after all retries have failed). // Resolved at compile time // Default: null
 *     stop_worker_on_signals?: Param|int|string|list<scalar|Param|null>,
 *     reject_redelivered_messages?: bool|Param, // Whether redeliveries should be rejected and retried through a new message instead of being handled directly. This mostly makes sense for AMQP, which redelivers messages that were neither acknowledged nor rejected. Disabling it avoids losing a message when the retry or the failure transport is unreachable, at the risk of a redelivery loop that blocks the queue. // Resolved at compile time // Default: true
 *     deduplication?: array{
 *         lock_factory?: scalar|Param|null, // The service ID of the lock factory used to deduplicate messages, "lock.factory" when not set. // Resolved at compile time // Default: null
 *     },
 *     identity_stamps?: bool|Param, // Adds a message id and a causation id to dispatched messages, and a correlation id at the start of each flow. // Resolved at compile time // Default: false
 *     default_bus?: scalar|Param|null, // Resolved at compile time // Default: null
 *     buses?: array<array{ // Default: {"messenger.bus.default":{"default_middleware":{"enabled":true,"allow_no_handlers":false,"allow_no_senders":true},"middleware":[],"messages":[],"unwrap_exceptions":false}}
 *         default_middleware?: Param|bool|string|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: true
 *             allow_no_handlers?: bool|Param, // Default: false
 *             allow_no_senders?: bool|Param, // Default: true
 *         },
 *         middleware?: Param|string|list<Param|string|array{ // Default: []
 *             id?: scalar|Param|null, // Resolved at compile time
 *             arguments?: list<mixed>,
 *         }>,
 *         messages?: Param|string|list<scalar|Param|null>,
 *         unwrap_exceptions?: bool|Param, // Whether the application gets the exception of the failing handler instead of a HandlerFailedException when it dispatches a message. // Resolved at compile time // Default: false
 *     }>,
 * }
 * @psalm-type SemaphoreConfig = Param|bool|string|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     resources?: Param|string|array<scalar|Param|null>,
 * }
 * @psalm-type WorkflowConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     workflows?: array<array{ // Default: []
 *         audit_trail?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: false
 *         },
 *         type?: "workflow"|"state_machine"|Param, // Resolved at compile time // Default: "state_machine"
 *         marking_store?: array{
 *             type?: "method"|Param, // Resolved at compile time
 *             property?: scalar|Param|null,
 *             service?: scalar|Param|null, // Resolved at compile time
 *         },
 *         supports?: Param|string|list<scalar|Param|null>,
 *         definition_validators?: list<scalar|Param|null>,
 *         support_strategy?: scalar|Param|null, // Resolved at compile time
 *         initial_marking?: \BackedEnum|Param|string|list<scalar|Param|null>,
 *         events_to_dispatch?: null|list<string|Param>,
 *         places?: Param|string|list<Param|string|array{ // Default: []
 *             name?: scalar|Param|null, // Resolved at compile time
 *             metadata?: array<mixed>,
 *         }>,
 *         transitions?: list<array{ // Default: []
 *             name?: string|Param, // Resolved at compile time
 *             guard?: string|Param, // An expression to block the transition. // Resolved at compile time
 *             from?: \BackedEnum|Param|string|list<Param|string|array{ // Default: []
 *                 place?: string|Param,
 *                 weight?: int|Param, // Default: 1
 *             }>,
 *             to?: \BackedEnum|Param|string|list<Param|string|array{ // Default: []
 *                 place?: string|Param,
 *                 weight?: int|Param, // Default: 1
 *             }>,
 *             weight?: int|Param, // Default: 1
 *             metadata?: array<mixed>,
 *         }>,
 *         metadata?: array<mixed>,
 *     }>,
 * }
 * @psalm-type RemoteEventConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 * }
 * @psalm-type HtmlSanitizerConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     sanitizers?: array<array{ // Default: []
 *         default_action?: "drop"|"block"|"allow"|Param, // Defines how the sanitizer must behave by default. // Resolved at compile time
 *         allow_safe_elements?: bool|Param, // Allows "safe" elements and attributes. // Resolved at compile time // Default: false
 *         allow_static_elements?: bool|Param, // Allows all static elements and attributes from the W3C Sanitizer API standard. // Resolved at compile time // Default: false
 *         allow_elements?: array<mixed>,
 *         block_elements?: Param|string|list<string|Param>,
 *         drop_elements?: Param|string|list<string|Param>,
 *         allow_attributes?: array<mixed>,
 *         drop_attributes?: array<mixed>,
 *         force_attributes?: array<array<string|Param>>,
 *         force_https_urls?: bool|Param, // Transforms URLs using the HTTP scheme to use the HTTPS scheme instead. // Default: false
 *         allowed_link_schemes?: Param|string|list<string|Param>,
 *         allowed_link_hosts?: Param|null|string|list<string|Param>,
 *         allow_relative_links?: bool|Param, // Allows relative URLs to be used in links href attributes. // Default: false
 *         allowed_media_schemes?: Param|string|list<string|Param>,
 *         allowed_media_hosts?: Param|null|string|list<string|Param>,
 *         allow_relative_medias?: bool|Param, // Allows relative URLs to be used in media source attributes (img, audio, video, ...). // Default: false
 *         with_attribute_sanitizers?: Param|string|list<string|Param>,
 *         without_attribute_sanitizers?: Param|string|list<string|Param>,
 *         max_input_length?: int|Param, // The maximum length allowed for the sanitized input. // Resolved at compile time // Default: 0
 *     }>,
 * }
 * @psalm-type TypeInfoConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     aliases?: array<scalar|Param|null>,
 * }
 * @psalm-type PropertyAccessConfig = bool|array{ // Property access configuration
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     magic_call?: bool|Param, // Resolved at compile time // Default: false
 *     magic_get?: bool|Param, // Resolved at compile time // Default: true
 *     magic_set?: bool|Param, // Resolved at compile time // Default: true
 *     throw_exception_on_invalid_index?: bool|Param, // Resolved at compile time // Default: false
 *     throw_exception_on_invalid_property_path?: bool|Param, // Resolved at compile time // Default: true
 *     wildcard_reads?: bool|Param, // Enables reading every element of a collection through a "[*]" wildcard. // Default: false
 * }
 * @psalm-type PropertyInfoConfig = bool|array{ // Property info configuration
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     with_constructor_extractor?: bool|Param, // Registers the constructor extractor. // Resolved at compile time // Default: true
 * }
 * @psalm-type UidConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     default_uuid_version?: 7|6|4|1|Param, // Default: 7
 *     name_based_uuid_version?: 5|3|Param, // Default: 5
 *     name_based_uuid_namespace?: scalar|Param|null,
 *     time_based_uuid_version?: 7|6|1|Param, // Default: 7
 *     time_based_uuid_node?: scalar|Param|null,
 *     uuid47_secret?: scalar|Param|null, // A high-entropy secret used by the "uuid47_transformer" service. Defaults to the "kernel.secret" parameter; the service is not registered when neither is defined. // Default: null
 * }
 * @psalm-type SchedulerConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     use_messenger_routing?: bool|Param|null, // Whether scheduled messages are routed to the Messenger senders configured for their class, as any other dispatched message is. A class with no sender configured still runs in the scheduler worker, and a "transports" option set on a task still wins. // Resolved at compile time // Default: null
 *     schedules?: array<array{ // Default: []
 *         stateful?: bool|Param, // Whether the schedule keeps its state in the "cache.scheduler" pool and, when locks are enabled, runs in only one worker at a time. // Resolved at compile time // Default: false
 *         cache_pool?: scalar|Param|null, // The cache pool that stores the state of the schedule, so that a restarted worker resumes where the previous one stopped. // Resolved at compile time // Default: null
 *         lock_factory?: scalar|Param|null, // The service ID of the lock factory used to run the schedule in only one worker at a time. // Resolved at compile time // Default: null
 *         process_only_last_missed_run?: bool|Param, // Whether a task that missed several runs runs only once instead of once per missed run. // Resolved at compile time // Default: false
 *     }>,
 * }
 * @psalm-type JsonStreamerConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     default_options?: array{
 *         include_null_properties?: bool|Param, // Encode the properties with null value // Default: false
 *         cache_variant?: string|Param, // Partition the generated code cache, for property metadata loaders producing several payload shapes
 *         ...<string, mixed>
 *     },
 * }
 * @psalm-type AssetMapperConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     paths?: Param|string|array<scalar|Param|null>,
 *     excluded_patterns?: list<scalar|Param|null>,
 *     exclude_dotfiles?: bool|Param, // If true, any files starting with "." will be excluded from the asset mapper. // Default: true
 *     server?: bool|Param, // If true, a "dev server" will return the assets from the public directory (true in "debug" mode only by default). // Resolved at compile time // Default: "%kernel.debug%"
 *     public_prefix?: scalar|Param|null, // The public path where the assets will be written to (and served from when "server" is true). // Resolved at compile time // Default: "/assets/"
 *     metadata_dir?: scalar|Param|null, // The directory where "asset-map:compile" writes manifest.json, importmap.json and entrypoint.*.json. These files are read by PHP only, so they do not need to be exposed to the browser. // Default: null
 *     missing_import_mode?: "strict"|"warn"|"ignore"|Param|null, // Behavior if an asset cannot be found when imported from JavaScript or CSS files - e.g. "import './non-existent.js'". "strict" means an exception is thrown, "warn" means a warning is logged, "ignore" means the import is left as-is. Defaults to "strict" in debug mode and to "warn" otherwise. // Default: null
 *     extensions?: array<scalar|Param|null>,
 *     importmap_path?: scalar|Param|null, // The path of the importmap.php file. // Default: "%kernel.project_dir%/importmap.php"
 *     importmap_polyfill?: scalar|Param|null, // The importmap name that will be used to load the polyfill. Set to false to disable. // Default: "es-module-shims"
 *     importmap_entries?: "all"|"reachable"|Param, // Which entries end up in the rendered importmap: "all" of them, or only the ones "reachable" from the rendered entrypoints (their eager and lazy import chains) plus the polyfill. // Default: "all"
 *     importmap_script_attributes?: array<scalar|Param|null>,
 *     importmap_integrity_algorithms?: list<"sha256"|"sha384"|"sha512"|Param>,
 *     vendor_dir?: scalar|Param|null, // The directory to store JavaScript vendors. // Default: "%kernel.project_dir%/assets/vendor"
 *     minimum_release_age?: int|Param, // Minimum age in seconds a package version must have to be considered when checking for updates (0 disables the check). Enabling it makes update checks download the full npm metadata document, which is larger than the abbreviated one. // Default: 0
 *     precompress?: bool|array{ // Precompress assets with Brotli, Zstandard and gzip.
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         formats?: list<scalar|Param|null>,
 *         extensions?: list<scalar|Param|null>,
 *     },
 * }
 * @psalm-type RateLimiterConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     builder?: array{ // Configuration for the RateLimiterBuilder service.
 *         lock_factory?: scalar|Param|null, // The service ID of the lock factory to use with the RateLimiterBuilder. // Resolved at compile time // Default: "auto"
 *         cache_pool?: scalar|Param|null, // The cache pool to use with RateLimiterBuilder. // Resolved at compile time // Default: "cache.rate_limiter"
 *         storage_service?: scalar|Param|null, // The service ID of a custom storage implementation, this precedes any configured "cache_pool". // Resolved at compile time // Default: null
 *     },
 *     limiters?: array<array{ // Default: []
 *         lock_factory?: scalar|Param|null, // The service ID of the lock factory used by this limiter (or null to disable locking). // Resolved at compile time // Default: "auto"
 *         cache_pool?: scalar|Param|null, // The cache pool to use for storing the current limiter state. // Resolved at compile time // Default: "cache.rate_limiter"
 *         storage_service?: scalar|Param|null, // The service ID of a custom storage implementation, this precedes any configured "cache_pool". // Resolved at compile time // Default: null
 *         policy?: "fixed_window"|"token_bucket"|"sliding_window"|"compound"|"no_limit"|Param, // The algorithm to be used by this limiter. // Resolved at compile time
 *         limiters?: Param|string|array<array{ // Default: []
 *             key?: scalar|Param|null, // The key to pass to this limiter, instead of the one passed to the compound limiter's create() method. // Default: null
 *         }>,
 *         limit?: int|Param, // The maximum allowed hits in a fixed interval or burst.
 *         interval?: scalar|Param|null, // Configures the fixed interval if "policy" is set to "fixed_window" or "sliding_window". The value must be a number followed by "second", "minute", "hour", "day", "week" or "month" (or their plural equivalent).
 *         rate?: array{ // Configures the fill rate if "policy" is set to "token_bucket".
 *             interval?: scalar|Param|null, // Configures the rate interval. The value must be a number followed by "second", "minute", "hour", "day", "week" or "month" (or their plural equivalent).
 *             amount?: int|Param, // Amount of tokens to add each interval. // Default: 1
 *         },
 *         anchor_at?: scalar|Param|null, // Aligns the "fixed_window" policy to a calendar (e.g. "2024-01-05 00:00:00 UTC" combined with `interval: 1 month` resets the counter on the 5th of each month). UTC if not specified. // Default: null
 *     }>,
 * }
 * @psalm-type WebhookConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     message_bus?: scalar|Param|null, // The message bus to use. // Resolved at compile time // Default: "messenger.default_bus"
 *     http_client?: scalar|Param|null, // The HTTP client to use to send webhooks. // Resolved at compile time // Default: "http_client"
 *     no_private_network?: bool|array{ // Refuse to send webhooks to URLs that resolve to a private network.
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         subnets?: Param|null|string|list<scalar|Param|null>,
 *         allow_list?: Param|string|list<scalar|Param|null>,
 *     },
 *     event_header_name?: scalar|Param|null, // Default: "Webhook-Event"
 *     id_header_name?: scalar|Param|null, // Default: "Webhook-Id"
 *     timestamp_header_name?: scalar|Param|null, // Default: "Webhook-Timestamp"
 *     signature_header_name?: scalar|Param|null, // Default: "Webhook-Signature"
 *     signing_algorithm?: scalar|Param|null, // Default: "sha256"
 *     signature_format?: "legacy"|"standard"|"transitional"|Param, // The signature scheme to emit and to require: "legacy" (default) for Symfony's historical "<algo>=<hex>" over the event name, the id and the body; "standard" for the Standard Webhooks "v1,<base64>" over the id, the timestamp and the body, which moves the event name from the "Webhook-Event" header to the payload's "type" key; "transitional" for both at once, during a migration. // Resolved at compile time // Default: "legacy"
 *     timestamp_tolerance?: int|Param, // How far, in seconds, an incoming Standard Webhooks timestamp may be from the current time before the request is rejected as a replay. Set to 0 to accept any timestamp. Legacy signatures carry no timestamp and are never bounded. // Default: 300
 *     routing?: array<array{ // Default: []
 *         service?: scalar|Param|null, // The id of the request parser service for this type of webhook; defaults to the generic parser of the component, which checks the signature scheme set in "signature_format". // Resolved at compile time // Default: "webhook.request_parser"
 *         secret?: scalar|Param|null, // The secret used to verify incoming request signatures. It must be set in production: with an empty value, depending on the parser, requests from any sender are accepted or every request is rejected. // Default: ""
 *     }>,
 * }
 * @psalm-type HttpClientConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     max_host_connections?: int|Param, // The maximum number of connections to a single host.
 *     recorder?: bool|array{ // Record HTTP exchanges into HAR files and replay them in tests (see RecorderHttpClient).
 *         enabled?: bool|Param|null, // Defaults to true when "framework.test" is enabled, to false otherwise. // Resolved at compile time // Default: null
 *         redactor?: scalar|Param|null, // Service id of a RedactorInterface; when set, "redact" and "redact_except" are ignored. // Resolved at compile time // Default: null
 *         redact?: list<scalar|Param|null>,
 *         redact_except?: list<scalar|Param|null>,
 *     },
 *     default_options?: array{
 *         vars?: array<mixed>,
 *         headers?: array<mixed>,
 *         max_redirects?: int|Param, // The maximum number of redirects to follow.
 *         http_version?: scalar|Param|null, // The default HTTP version, typically 1.1 or 2.0, leave to null for the best version.
 *         resolve?: array<scalar|Param|null>,
 *         proxy?: scalar|Param|null, // The URL of the proxy to pass requests through or null for automatic detection.
 *         no_proxy?: scalar|Param|null, // A comma separated list of hosts that do not require a proxy to be reached.
 *         timeout?: float|Param, // The idle timeout, defaults to the "default_socket_timeout" ini parameter.
 *         max_duration?: float|Param, // The maximum execution time for the request+response as a whole.
 *         max_connect_duration?: float|Param, // The maximum duration allowed for DNS + TCP + TLS connection; a value lower than or equal to 0 means unlimited.
 *         bindto?: scalar|Param|null, // A network interface name, IP address, a host name or a UNIX socket to bind to.
 *         verify_peer?: bool|Param, // Indicates if the peer should be verified in a TLS context.
 *         verify_host?: bool|Param, // Indicates if the host should exist as a certificate common name.
 *         cafile?: scalar|Param|null, // A certificate authority file.
 *         capath?: scalar|Param|null, // A directory that contains multiple certificate authority files.
 *         local_cert?: scalar|Param|null, // A PEM formatted certificate file.
 *         local_pk?: scalar|Param|null, // A private key file.
 *         passphrase?: scalar|Param|null, // The passphrase used to encrypt the "local_pk" file.
 *         ciphers?: scalar|Param|null, // A list of TLS ciphers separated by colons, commas or spaces (e.g. "RC3-SHA:TLS13-AES-128-GCM-SHA256"...).
 *         peer_fingerprint?: array{ // Associative array: hashing algorithm => hash(es).
 *             sha1?: mixed,
 *             pin-sha256?: mixed,
 *             md5?: mixed,
 *         },
 *         crypto_method?: scalar|Param|null, // The minimum version of TLS to accept; must be one of STREAM_CRYPTO_METHOD_TLSv*_CLIENT constants.
 *         extra?: array<mixed>,
 *         rate_limiter?: scalar|Param|null, // Rate limiter name to use for throttling requests. // Resolved at compile time // Default: null
 *         caching?: bool|array{ // Caching configuration.
 *             enabled?: bool|Param, // Resolved at compile time // Default: false
 *             cache_pool?: string|Param, // The taggable cache pool to use for storing the responses. // Resolved at compile time // Default: "cache.http_client"
 *             shared?: bool|Param, // Indicates whether the cache is shared (public) or private. // Default: true
 *             max_ttl?: int|Param, // The maximum TTL (in seconds) allowed for cached responses. // Default: 86400
 *         },
 *         retry_failed?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: false
 *             base_uris?: Param|string|list<string|Param>,
 *             retry_strategy?: scalar|Param|null, // service id to override the retry strategy. // Resolved at compile time // Default: null
 *             http_codes?: Param|int|string|array<array{ // Default: []
 *                 code?: int|Param,
 *                 methods?: Param|string|list<string|Param>,
 *             }>,
 *             max_retries?: int|Param, // Default: 3
 *             delay?: int|Param, // Time in ms to delay (or the initial value when multiplier is used). // Default: 1000
 *             multiplier?: float|Param, // If greater than 1, delay will grow exponentially for each retry: delay * (multiple ^ retries). // Default: 2
 *             max_delay?: int|Param, // Max time in ms that a retry should ever be delayed (0 = infinite). // Default: 0
 *             jitter?: float|Param, // Randomness in percent (between 0 and 1) to apply to the delay. // Default: 0.1
 *         },
 *     },
 *     mock_response_factory?: scalar|Param|null, // `true` to always return empty 200 responses, or the id of the service to use to generate mock responses - which should be either an invokable or an iterable. // Resolved at compile time
 *     scoped_clients?: array<Param|string|array{ // Default: []
 *         scope?: scalar|Param|null, // The regular expression that the request URL must match before adding the other options. When none is provided, the base URI is used instead. The regular expression should end with a "/", for example "https://api\.github\.com/", so that it doesn't match other hosts.
 *         base_uri?: scalar|Param|null, // The URI to resolve relative URLs, following rules in RFC 3985, section 2.
 *         auth_basic?: scalar|Param|null, // An HTTP Basic authentication "username:password".
 *         auth_bearer?: scalar|Param|null, // A token enabling HTTP Bearer authorization.
 *         auth_ntlm?: scalar|Param|null, // A "username:password" pair to use Microsoft NTLM authentication (requires the cURL extension).
 *         query?: array<scalar|Param|null>,
 *         mock_response_factory?: scalar|Param|null, // `true` to always return empty 200 responses, `false` to disable mocking, or the id of the service to use to generate mock responses (invokable or iterable). // Resolved at compile time
 *         headers?: array<mixed>,
 *         max_redirects?: int|Param, // The maximum number of redirects to follow.
 *         http_version?: scalar|Param|null, // The default HTTP version, typically 1.1 or 2.0, leave to null for the best version.
 *         resolve?: array<scalar|Param|null>,
 *         proxy?: scalar|Param|null, // The URL of the proxy to pass requests through or null for automatic detection.
 *         no_proxy?: scalar|Param|null, // A comma separated list of hosts that do not require a proxy to be reached.
 *         timeout?: float|Param, // The idle timeout, defaults to the "default_socket_timeout" ini parameter.
 *         max_duration?: float|Param, // The maximum execution time for the request+response as a whole.
 *         max_connect_duration?: float|Param, // The maximum duration allowed for DNS + TCP + TLS connection; a value lower than or equal to 0 means unlimited.
 *         bindto?: scalar|Param|null, // A network interface name, IP address, a host name or a UNIX socket to bind to.
 *         verify_peer?: bool|Param, // Indicates if the peer should be verified in a TLS context.
 *         verify_host?: bool|Param, // Indicates if the host should exist as a certificate common name.
 *         cafile?: scalar|Param|null, // A certificate authority file.
 *         capath?: scalar|Param|null, // A directory that contains multiple certificate authority files.
 *         local_cert?: scalar|Param|null, // A PEM formatted certificate file.
 *         local_pk?: scalar|Param|null, // A private key file.
 *         passphrase?: scalar|Param|null, // The passphrase used to encrypt the "local_pk" file.
 *         ciphers?: scalar|Param|null, // A list of TLS ciphers separated by colons, commas or spaces (e.g. "RC3-SHA:TLS13-AES-128-GCM-SHA256"...).
 *         peer_fingerprint?: array{ // Associative array: hashing algorithm => hash(es).
 *             sha1?: mixed,
 *             pin-sha256?: mixed,
 *             md5?: mixed,
 *         },
 *         crypto_method?: scalar|Param|null, // The minimum version of TLS to accept; must be one of STREAM_CRYPTO_METHOD_TLSv*_CLIENT constants.
 *         extra?: array<mixed>,
 *         rate_limiter?: scalar|Param|null, // Rate limiter name to use for throttling requests. // Resolved at compile time // Default: null
 *         caching?: bool|array{ // Caching configuration.
 *             enabled?: bool|Param, // Resolved at compile time // Default: false
 *             cache_pool?: string|Param, // The taggable cache pool to use for storing the responses. // Resolved at compile time // Default: "cache.http_client"
 *             shared?: bool|Param, // Indicates whether the cache is shared (public) or private. // Default: true
 *             max_ttl?: int|Param, // The maximum TTL (in seconds) allowed for cached responses. // Default: 86400
 *         },
 *         retry_failed?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: false
 *             base_uris?: Param|string|list<string|Param>,
 *             retry_strategy?: scalar|Param|null, // service id to override the retry strategy. // Resolved at compile time // Default: null
 *             http_codes?: Param|int|string|array<array{ // Default: []
 *                 code?: int|Param,
 *                 methods?: Param|string|list<string|Param>,
 *             }>,
 *             max_retries?: int|Param, // Default: 3
 *             delay?: int|Param, // Time in ms to delay (or the initial value when multiplier is used). // Default: 1000
 *             multiplier?: float|Param, // If greater than 1, delay will grow exponentially for each retry: delay * (multiple ^ retries). // Default: 2
 *             max_delay?: int|Param, // Max time in ms that a retry should ever be delayed (0 = infinite). // Default: 0
 *             jitter?: float|Param, // Randomness in percent (between 0 and 1) to apply to the delay. // Default: 0.1
 *         },
 *     }>,
 * }
 * @psalm-type MailerConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     message_bus?: scalar|Param|null, // The message bus to use. Defaults to the default bus if the Messenger component is installed. // Resolved at compile time // Default: null
 *     dsn?: scalar|Param|null, // Default: null
 *     transports?: array<Param|string|array{ // Default: []
 *         dsn?: scalar|Param|null,
 *         rate_limiter?: scalar|Param|null, // Rate limiter name used to limit the number of messages sent through this transport; when the limit is exceeded, sending fails with a RateLimitExceededException. // Resolved at compile time // Default: null
 *     }>,
 *     envelope?: array{ // Mailer Envelope configuration
 *         sender?: scalar|Param|null,
 *         recipients?: Param|string|list<scalar|Param|null>,
 *         allowed_recipients?: Param|string|list<scalar|Param|null>,
 *     },
 *     headers?: array<Param|string|array{ // Default: []
 *         value?: mixed,
 *     }>,
 *     tracking?: array{ // Default open/click tracking for every message that does not carry an explicit "X-Track" header; null keeps each provider's default. An "X-Track" entry in the "headers" option wins over this one.
 *         opens?: true|false|Param|null, // Default: null
 *         clicks?: true|false|Param|null, // Default: null
 *     },
 *     dkim_signer?: bool|array{ // DKIM signer configuration
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         key?: scalar|Param|null, // Key content, or path to key (in PEM format with the `file://` prefix) // Default: ""
 *         domain?: scalar|Param|null, // Default: ""
 *         select?: scalar|Param|null, // Default: ""
 *         passphrase?: scalar|Param|null, // The private key passphrase // Default: ""
 *         options?: array<mixed>,
 *     },
 *     smime_signer?: bool|array{ // S/MIME signer configuration
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         key?: scalar|Param|null, // Path to key (in PEM format) // Default: ""
 *         certificate?: scalar|Param|null, // Path to certificate (in PEM format without the `file://` prefix) // Default: ""
 *         passphrase?: scalar|Param|null, // The private key passphrase // Default: null
 *         extra_certificates?: scalar|Param|null, // Default: null
 *         sign_options?: int|Param|null, // Default: null
 *     },
 *     smime_encrypter?: bool|array{ // S/MIME encrypter configuration
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         repository?: scalar|Param|null, // S/MIME certificate repository service. This service shall implement the `Symfony\Component\Mailer\EventListener\SmimeCertificateRepositoryInterface`. // Resolved at compile time // Default: ""
 *         certificates?: array<scalar|Param|null>,
 *         on_missing_certificate?: "send_unencrypted"|"fail"|"encrypt"|"skip"|Param, // Default behavior when a recipient has no S/MIME certificate: "send_unencrypted" (send the message unencrypted, deprecated since 8.2), "fail" (throw an exception), "encrypt" (encrypt for the recipients that have a certificate, the others receive an unreadable message), "skip" (encrypt for the recipients that have a certificate and drop the others from the envelope; note that "mailer.envelope.recipients" is applied afterwards and overrides that list). Can be overridden per message by setting the "X-SMime-Encrypt" header to one of these values. // Default: "send_unencrypted"
 *         encrypt_for_sender?: bool|Param, // Also encrypt for the sender, when a certificate is available for its address, so that the sender can read the messages it sent. // Default: false
 *         cipher?: int|Param|null, // A set of algorithms used to encrypt the message // Default: null
 *     },
 *     pgp_signer?: bool|array{ // PGP/MIME signer configuration
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         secret_key?: scalar|Param|null, // Path to the secret key (ASCII armored format without the `file://` prefix) // Default: ""
 *         public_key?: scalar|Param|null, // Path to the public key (ASCII armored format without the `file://` prefix) // Default: null
 *         passphrase?: scalar|Param|null, // The secret key passphrase // Default: null
 *         binary?: scalar|Param|null, // Path to the GnuPG binary // Default: "gpg"
 *         digest_algorithm?: "SHA224"|"SHA256"|"SHA384"|"SHA512"|Param, // The digest algorithm used to sign the message // Default: "SHA512"
 *     },
 *     pgp_encrypter?: bool|array{ // PGP/MIME encrypter configuration
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         repository?: scalar|Param|null, // Service or class implementing `Symfony\Component\Mailer\EventListener\PgpPublicKeyRepositoryInterface` to provide recipient PGP public keys. // Resolved at compile time // Default: ""
 *         keys?: array<scalar|Param|null>,
 *         binary?: scalar|Param|null, // Path to the GnuPG binary // Default: "gpg"
 *         cipher_algorithm?: "AES"|"AES192"|"AES256"|"TWOFISH"|"CAMELLIA128"|"CAMELLIA192"|"CAMELLIA256"|Param, // The cipher algorithm used to encrypt the message // Default: "AES256"
 *         timeout?: float|Param, // Timeout in seconds for the GPG process (null for no timeout) // Default: 60.0
 *         hide_recipients?: bool|Param, // Hide every recipient's key ID in the encrypted message (gpg --hidden-recipient-file). Recipients listed in the Bcc header are always hidden regardless of this option; set it to true to also hide To and Cc recipients. // Default: false
 *         on_missing_key?: "fail"|"encrypt"|"skip"|Param, // Default behavior when a recipient has no PGP public key: "fail" (throw an exception), "encrypt" (encrypt for the recipients that have a key, the others receive an unreadable message), "skip" (encrypt for the recipients that have a key and drop the others from the envelope; note that "mailer.envelope.recipients" is applied afterwards and overrides that list). The message is never sent unencrypted. Can be overridden per message by setting the "X-Pgp-Encrypt" header to one of these values. // Default: "fail"
 *         encrypt_for_sender?: bool|Param, // Also encrypt for the sender, when a public key is available for its address, so that the sender can read the messages it sent. // Default: false
 *     },
 * }
 * @psalm-type NotifierConfig = bool|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     message_bus?: scalar|Param|null, // The message bus to use. Defaults to the default bus if the Messenger component is installed. // Resolved at compile time // Default: null
 *     chatter_transports?: array<scalar|Param|null>,
 *     texter_transports?: array<scalar|Param|null>,
 *     notification_on_failed_messages?: bool|Param, // Resolved at compile time // Default: false
 *     channel_policy?: array<Param|string|list<scalar|Param|null>>,
 *     admin_recipients?: list<array{ // Default: []
 *         email?: scalar|Param|null,
 *         phone?: scalar|Param|null, // Default: ""
 *     }>,
 * }
 * @psalm-type KeyManagementConfig = Param|bool|string|array{
 *     enabled?: bool|Param, // Resolved at compile time // Default: true
 *     default_client?: scalar|Param|null, // Name of the default client (must match an entry of "clients"); inferred when only one client is registered. // Resolved at compile time // Default: null
 *     clients?: Param|string|array<Param|string|array{ // Default: []
 *         dsn?: string|Param,
 *         members?: array<scalar|Param|null>,
 *         retired?: list<scalar|Param|null>,
 *     }>,
 *     store?: array{ // Data key store: payloads then refer to a stored data key instead of carrying it, so the KMS is reached once per key and per process, and that key can be rewrapped under another provider without rewriting a payload.
 *         connection?: scalar|Param|null, // Service id of the DBAL connection holding the table. // Resolved at compile time // Default: "doctrine.dbal.default_connection"
 *         client?: scalar|Param|null, // Name of the client wrapping the data keys this store creates (must match an entry of "clients"); defaults to the default client. // Resolved at compile time // Default: null
 *         allowed_clients?: list<scalar|Param|null>,
 *         key_id?: scalar|Param|null, // Master key wrapping the data keys this store creates (backend-specific: alias, ARN, key URL, ...).
 *         secret?: Param|string|list<scalar|Param|null>,
 *         table?: scalar|Param|null, // Name of the table holding the wrapped data keys. // Default: "key_management_data_keys"
 *         read_self_contained?: bool|Param, // Whether a payload carrying its own wrapped data key is still read, through the default client. On while migrating to the stored format, off afterwards: such a payload resolves no row, so nothing the store checks applies to it. // Resolved at compile time // Default: false
 *         bind_wrapping_context?: bool|Param, // Whether the backend authenticates the reference and the scope of each data key as it wraps it. Off by default: not every backend accepts authenticated data, and turning it on needs the stored keys rewrapped. // Default: false
 *         max_age?: mixed, // Seconds after which the current root key of a scope is retired. The default is 30 days; 0 forces rotation on every call and null disables retirement. // Default: 2592000
 *     },
 *     doctrine_dbal?: array{
 *         types?: array<array{ // Default: []
 *             type?: string|Param, // Doctrine type converting the value before it is encrypted.
 *             key?: string|Param, // Master key encrypting the values, or the scope of their data key when "store" is configured.
 *         }>,
 *     },
 * }
 * @psalm-type FrameworkConfig = array{
 *     secret?: scalar|Param|null, // A secret that must not change. The options that sign data default to it and take a list of secrets to rotate theirs.
 *     http_method_override?: bool|Param, // Set true to enable support for the '_method' request parameter to determine the intended HTTP method on POST requests. // Resolved at compile time // Default: false
 *     allowed_http_method_override?: null|list<string|Param>,
 *     trust_x_sendfile_type_header?: scalar|Param|null, // Set true to enable support for xsendfile in binary file responses. // Default: "%env(bool:default::SYMFONY_TRUST_X_SENDFILE_TYPE_HEADER)%"
 *     ide?: scalar|Param|null, // Deprecated: Setting the "framework.ide.ide" configuration option is deprecated, use the "SYMFONY_IDE" env var instead. // Default: null
 *     test?: bool|Param, // Resolved at compile time
 *     default_locale?: scalar|Param|null, // Default: "en"
 *     set_locale_from_accept_language?: bool|Param, // Whether to use the Accept-Language HTTP header to set the Request locale (only when the "_locale" request attribute is not passed). // Default: false
 *     set_content_language_from_locale?: bool|Param, // Whether to set the Content-Language HTTP header on the Response using the Request locale. // Default: false
 *     enabled_locales?: list<scalar|Param|null>,
 *     trusted_hosts?: Param|string|list<scalar|Param|null>,
 *     trusted_proxies?: mixed, // Default: ["%env(default::SYMFONY_TRUSTED_PROXIES)%"]
 *     trusted_headers?: Param|string|list<scalar|Param|null>,
 *     error_controller?: scalar|Param|null, // Default: "error_controller"
 *     handle_all_throwables?: bool|Param, // HttpKernel will handle all kinds of \Throwable. // Default: true
 *     csrf_protection?: bool|array{
 *         enabled?: scalar|Param|null, // Resolved at compile time // Default: null
 *         stateless_token_ids?: list<scalar|Param|null>,
 *         check_header?: scalar|Param|null, // Whether to check the CSRF token in a header in addition to a cookie when using stateless protection. // Default: false
 *         cookie_name?: scalar|Param|null, // The name of the cookie to use when using stateless protection. // Default: "csrf-token"
 *     },
 *     form?: bool|array{ // Form configuration
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         csrf_protection?: bool|array{
 *             enabled?: scalar|Param|null, // Resolved at compile time // Default: null
 *             token_id?: scalar|Param|null, // Default: null
 *             field_name?: scalar|Param|null, // Default: "_token"
 *             field_attr?: array<scalar|Param|null>,
 *         },
 *     },
 *     http_cache?: bool|array{ // HTTP cache configuration
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         debug?: bool|Param, // Default: "%kernel.debug%"
 *         trace_level?: "none"|"short"|"full"|Param,
 *         trace_header?: scalar|Param|null,
 *         cache_status?: scalar|Param|null, // Enables the RFC 9211 "Cache-Status" response header and names this cache in it, e.g. "Symfony". No header is added when null.
 *         default_ttl?: int|Param,
 *         private_headers?: list<scalar|Param|null>,
 *         skip_response_headers?: list<scalar|Param|null>,
 *         allow_reload?: bool|Param,
 *         allow_revalidate?: bool|Param,
 *         stale_while_revalidate?: int|Param,
 *         stale_if_error?: int|Param,
 *         terminate_on_cache_hit?: bool|Param, // Deprecated: Setting the "framework.http_cache.terminate_on_cache_hit.terminate_on_cache_hit" configuration option is deprecated. It will be removed in version 9.0.
 *     },
 *     esi?: bool|array{ // ESI configuration
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *     },
 *     ssi?: bool|array{ // SSI configuration
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *     },
 *     fragments?: bool|array{ // Fragments configuration
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         hinclude_default_template?: scalar|Param|null, // Deprecated: Setting the "framework.fragments.hinclude_default_template.hinclude_default_template" configuration option is deprecated. It will be removed in version 9.0. // Default: null
 *         path?: scalar|Param|null, // Default: "/_fragment"
 *     },
 *     uri_signer?: array{ // URI signer configuration
 *         secret?: Param|string|list<scalar|Param|null>,
 *         expiration?: int|Param|null, // Default expiration of signed URIs, in seconds. // Default: null
 *     },
 *     profiler?: bool|array{ // Profiler configuration
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         collect?: bool|Param, // Default: true
 *         collect_parameter?: scalar|Param|null, // The name of the parameter to use to enable or disable collection on a per request basis. // Default: null
 *         only_exceptions?: bool|Param, // Default: false
 *         only_main_requests?: bool|Param, // Default: false
 *         excluded_paths?: Param|string|list<scalar|Param|null>,
 *         excluded_http_codes?: Param|int|string|array<Param|bool|string|list<scalar|Param|null>>,
 *         dsn?: scalar|Param|null, // Resolved at compile time // Default: "file:%kernel.cache_dir%/profiler"
 *         collect_serializer_data?: true|Param, // Deprecated: Setting the "framework.profiler.collect_serializer_data.collect_serializer_data" configuration option is deprecated. It will be removed in version 9.0. // Default: true
 *     },
 *     workflows?: WorkflowConfig,
 *     router?: RouterConfig,
 *     assets?: AssetConfig,
 *     asset_mapper?: AssetMapperConfig,
 *     translator?: TranslationConfig,
 *     validation?: ValidationConfig,
 *     serializer?: SerializerConfig,
 *     property_access?: PropertyAccessConfig,
 *     type_info?: TypeInfoConfig,
 *     property_info?: PropertyInfoConfig,
 *     cache?: CacheConfig,
 *     web_link?: WebLinkConfig,
 *     lock?: LockConfig,
 *     semaphore?: SemaphoreConfig,
 *     messenger?: MessengerConfig,
 *     scheduler?: SchedulerConfig,
 *     http_client?: HttpClientConfig,
 *     mailer?: MailerConfig,
 *     notifier?: NotifierConfig,
 *     rate_limiter?: RateLimiterConfig,
 *     uid?: UidConfig,
 *     html_sanitizer?: HtmlSanitizerConfig,
 *     webhook?: WebhookConfig,
 *     remote_event?: RemoteEventConfig,
 *     json_streamer?: JsonStreamerConfig,
 *     session?: bool|array{ // Session configuration
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         storage_factory_id?: scalar|Param|null, // Defaults to "session.storage.factory.mock_file" when "framework.test" is true, to "session.storage.factory.native" otherwise. // Resolved at compile time // Default: null
 *         handler_id?: scalar|Param|null, // Defaults to using the native session handler, or to the native *file* session handler if "save_path" is not null.
 *         name?: scalar|Param|null,
 *         cookie_lifetime?: scalar|Param|null,
 *         cookie_path?: scalar|Param|null,
 *         cookie_domain?: scalar|Param|null,
 *         cookie_secure?: true|false|"auto"|Param, // Resolved at compile time // Default: "auto"
 *         cookie_httponly?: bool|Param, // Default: true
 *         cookie_samesite?: null|"lax"|"strict"|"none"|Param, // Default: "lax"
 *         use_cookies?: bool|Param,
 *         gc_divisor?: scalar|Param|null,
 *         gc_probability?: scalar|Param|null,
 *         gc_maxlifetime?: scalar|Param|null,
 *         save_path?: scalar|Param|null, // Defaults to "%kernel.share_dir%/sessions" if the "handler_id" option is not null.
 *         metadata_update_threshold?: int|Param, // Seconds to wait between 2 session metadata updates. // Default: 0
 *         isolate_attributes?: bool|Param, // Whether to deep-clone the values read from and passed to session attributes, so that only values passed to set() are saved. // Default: false
 *     },
 *     request?: bool|array{ // Request configuration
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         formats?: array<Param|string|list<scalar|Param|null>>,
 *         serializer?: scalar|Param|null, // Service id of the serializer that maps request payloads and query strings to controller arguments with #[MapRequestPayload] and #[MapQueryString], e.g. "serializer.api" for the named serializer "api". // Resolved at compile time // Default: null
 *     },
 *     response?: array{ // Response configuration
 *         serializer?: scalar|Param|null, // Service id of the serializer that serializes the values returned by controllers with #[Serialize], e.g. "serializer.api" for the named serializer "api". // Resolved at compile time // Default: null
 *     },
 *     php_errors?: array{ // PHP errors handling configuration
 *         log?: mixed, // Use the application logger instead of the PHP logger for logging PHP errors. // Resolved at compile time // Default: true
 *         throw?: bool|Param|null, // Throw PHP errors as \ErrorException instances. Enabled by default when debug is enabled. // Resolved at compile time // Default: null
 *     },
 *     exceptions?: array<array{ // Default: []
 *         log_level?: scalar|Param|null, // The level of log message. Null to let Symfony decide. // Default: null
 *         status_code?: scalar|Param|null, // The status code of the response. Null or 0 to let Symfony decide. // Default: null
 *         log_channel?: scalar|Param|null, // The channel of log message. Null to let Symfony decide. // Resolved at compile time // Default: null
 *     }>,
 *     disallow_search_engine_index?: bool|Param|null, // Enabled by default when debug is enabled. // Resolved at compile time // Default: null
 *     secrets?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *         vault_directory?: scalar|Param|null, // Default: "%kernel.project_dir%/config/secrets/%kernel.runtime_environment%"
 *         local_dotenv_file?: scalar|Param|null, // Resolved at compile time // Default: "%kernel.project_dir%/.env.%kernel.environment%.local"
 *         decryption_env_var?: scalar|Param|null, // Resolved at compile time // Default: "base64:default::SYMFONY_DECRYPTION_SECRET"
 *     },
 * }
 * @psalm-type SecurityConfig = array{
 *     access_denied_url?: scalar|Param|null, // Default: null
 *     recent_authentication_lifetime?: int|Param, // Number of seconds an interactive authentication keeps granting IS_AUTHENTICATED_RECENTLY. Use it to make sensitive actions require the user to authenticate again. // Default: 7200
 *     very_recent_authentication_lifetime?: int|Param, // Number of seconds an interactive authentication keeps granting IS_AUTHENTICATED_VERY_RECENTLY, a stricter bar than IS_AUTHENTICATED_RECENTLY for the most sensitive actions. // Default: 300
 *     session_fixation_strategy?: "none"|"migrate"|"invalidate"|Param, // Default: "migrate"
 *     expose_security_errors?: value-of<\Symfony\Component\Security\Http\Authentication\ExposeSecurityLevel>|\Symfony\Component\Security\Http\Authentication\ExposeSecurityLevel|Param, // Resolved at compile time // Default: "none"
 *     erase_credentials?: bool|Param, // Deprecated: Setting the "security.erase_credentials.erase_credentials" configuration option is deprecated. It will be removed in Symfony 9.0, as the "eraseCredentials()" method was removed in Symfony 8.0. // Default: true
 *     access_decision_manager?: array{
 *         strategy?: "affirmative"|"consensus"|"unanimous"|"priority"|Param, // Resolved at compile time
 *         service?: scalar|Param|null, // Resolved at compile time
 *         strategy_service?: scalar|Param|null, // Resolved at compile time
 *         allow_if_all_abstain?: bool|Param, // Resolved at compile time // Default: false
 *         allow_if_equal_granted_denied?: bool|Param, // Resolved at compile time // Default: true
 *     },
 *     password_hashers?: array<Param|string|array{ // Default: []
 *         algorithm?: scalar|Param|null, // Resolved at compile time
 *         migrate_from?: Param|string|list<scalar|Param|null>,
 *         hash_algorithm?: scalar|Param|null, // Name of hashing algorithm for PBKDF2 (i.e. sha256, sha512, etc..) See hash_algos() for a list of supported algorithms. // Default: "sha512"
 *         key_length?: scalar|Param|null, // Default: 40
 *         ignore_case?: bool|Param, // Default: false
 *         encode_as_base64?: bool|Param, // Default: true
 *         iterations?: scalar|Param|null, // Default: 5000
 *         cost?: int|Param|null, // Defaults to the lowest value bcrypt accepts when "framework.test" is enabled. // Default: null
 *         memory_cost?: scalar|Param|null, // Defaults to the lowest value argon2 accepts when "framework.test" is enabled. // Resolved at compile time // Default: null
 *         time_cost?: scalar|Param|null, // Defaults to the lowest value argon2 accepts when "framework.test" is enabled. // Default: null
 *         id?: scalar|Param|null, // Resolved at compile time
 *     }>,
 *     providers?: array<array{ // Default: []
 *         id?: scalar|Param|null, // Resolved at compile time
 *         chain?: array{
 *             providers?: Param|string|list<scalar|Param|null>,
 *         },
 *         memory?: array{
 *             users?: array<array{ // Default: []
 *                 password?: scalar|Param|null, // Default: null
 *                 roles?: Param|string|list<scalar|Param|null>,
 *             }>,
 *         },
 *         ldap?: array{
 *             service?: scalar|Param|null, // Resolved at compile time
 *             base_dn?: scalar|Param|null,
 *             search_dn?: scalar|Param|null, // Default: null
 *             search_password?: scalar|Param|null, // Default: null
 *             extra_fields?: list<scalar|Param|null>,
 *             default_roles?: Param|string|list<scalar|Param|null>,
 *             role_fetcher?: scalar|Param|null, // Resolved at compile time // Default: null
 *             uid_key?: scalar|Param|null, // Default: "sAMAccountName"
 *             filter?: scalar|Param|null, // Default: "({uid_key}={user_identifier})"
 *             password_attribute?: scalar|Param|null, // Default: null
 *         },
 *         oidc?: array{
 *             enabled?: bool|Param, // Internal marker; the OIDC provider has no configuration options. // Default: true
 *             ...<string, mixed>
 *         },
 *         entity?: array{
 *             class?: scalar|Param|null, // The full entity class name of your user class.
 *             property?: scalar|Param|null, // Default: null
 *             manager_name?: scalar|Param|null, // Default: null
 *         },
 *         lexik_jwt?: array{
 *             class?: scalar|Param|null, // Default: "Lexik\\Bundle\\JWTAuthenticationBundle\\Security\\User\\JWTUser"
 *         },
 *     }>,
 *     firewalls?: array<array{ // Default: []
 *         pattern?: scalar|Param|null, // Resolved at compile time
 *         host?: scalar|Param|null,
 *         methods?: Param|string|list<scalar|Param|null>,
 *         security?: bool|Param, // Resolved at compile time // Default: true
 *         user_checker?: scalar|Param|null, // The UserChecker to use when authenticating users in this firewall. // Resolved at compile time // Default: "security.user_checker"
 *         user_checker_on_refresh?: bool|Param, // Whether to run this firewall's UserChecker again when the user is refreshed from the session, so that an account disabled during the session is rejected on the next request. It then runs on every request of this firewall, so enable it only if that checker is safe to call that often. // Resolved at compile time // Default: false
 *         request_matcher?: scalar|Param|null, // Resolved at compile time
 *         access_denied_url?: scalar|Param|null,
 *         access_denied_handler?: scalar|Param|null, // Resolved at compile time
 *         entry_point?: scalar|Param|null, // An enabled authenticator name or a service id that implements "Symfony\Component\Security\Http\EntryPoint\AuthenticationEntryPointInterface". // Resolved at compile time
 *         entry_point_path?: scalar|Param|null, // A path, an absolute URL or a route name to redirect anonymous users to when they need to authenticate.
 *         re_authentication_entry_point?: scalar|Param|null, // An enabled authenticator name or a service id implementing "Symfony\Component\Security\Http\EntryPoint\ReAuthenticationEntryPointInterface", started when the vote denying access asks for a re-authentication. Defaults to the firewall entry point when it implements this interface. // Resolved at compile time
 *         provider?: scalar|Param|null, // Resolved at compile time
 *         stateless?: bool|Param, // Resolved at compile time // Default: false
 *         lazy?: bool|Param, // Resolved at compile time // Default: false
 *         context?: scalar|Param|null, // Resolved at compile time
 *         logout?: array{
 *             enable_csrf?: bool|Param|null, // Resolved at compile time // Default: null
 *             csrf_token_id?: scalar|Param|null, // Default: "logout"
 *             csrf_parameter?: scalar|Param|null, // Default: "_csrf_token"
 *             csrf_token_manager?: scalar|Param|null, // Resolved at compile time
 *             path?: scalar|Param|null, // Resolved at compile time // Default: "/logout"
 *             target?: scalar|Param|null, // Default: "/"
 *             invalidate_session?: bool|Param, // Resolved at compile time // Default: true
 *             clear_site_data?: Param|string|list<"*"|"cache"|"cookies"|"storage"|"clientHints"|"executionContexts"|"prefetchCache"|"prerenderCache"|Param>,
 *             delete_cookies?: Param|string|array<array{ // Default: []
 *                 path?: scalar|Param|null, // Default: null
 *                 domain?: scalar|Param|null, // Default: null
 *                 secure?: scalar|Param|null, // Default: false
 *                 samesite?: scalar|Param|null, // Default: null
 *                 partitioned?: scalar|Param|null, // Default: false
 *             }>,
 *         },
 *         switch_user?: array{
 *             provider?: scalar|Param|null, // Resolved at compile time
 *             parameter?: scalar|Param|null, // Default: "_switch_user"
 *             role?: scalar|Param|null, // Default: "ROLE_ALLOWED_TO_SWITCH"
 *             target_route?: scalar|Param|null, // Default: null
 *             path?: scalar|Param|null, // Restrict user switching to this path (a path or route name). Declaring the route POST-only is up to the application. The parameter is no longer read from the request headers in this mode. // Default: null
 *             enable_csrf?: bool|Param|null, // Resolved at compile time // Default: null
 *             csrf_token_id?: scalar|Param|null, // Default: "switch_user"
 *             csrf_parameter?: scalar|Param|null, // Default: "_csrf_token"
 *             csrf_token_manager?: scalar|Param|null, // Resolved at compile time
 *         },
 *         required_badges?: list<scalar|Param|null>,
 *         custom_authenticators?: list<scalar|Param|null>,
 *         login_throttling?: array{
 *             limiter?: scalar|Param|null, // A service id implementing "Symfony\Component\HttpFoundation\RateLimiter\RequestRateLimiterInterface". // Resolved at compile time
 *             max_attempts?: int|Param, // Resolved at compile time // Default: 5
 *             interval?: scalar|Param|null, // Default: "1 minute"
 *             lock_factory?: scalar|Param|null, // The service ID of the lock factory used by the login rate limiter ("auto" to use the default one when the Lock component is configured, or null to disable locking). // Resolved at compile time // Default: "auto"
 *             cache_pool?: string|Param, // The cache pool to use for storing the limiter state // Resolved at compile time // Default: "cache.rate_limiter"
 *             storage_service?: string|Param|null, // The service ID of a custom storage implementation, this precedes any configured "cache_pool" // Resolved at compile time // Default: null
 *         },
 *         x509?: array{
 *             provider?: scalar|Param|null, // Resolved at compile time
 *             user?: scalar|Param|null, // Default: "SSL_CLIENT_S_DN_Email"
 *             credentials?: scalar|Param|null, // Default: "SSL_CLIENT_S_DN"
 *             user_identifier?: scalar|Param|null, // Default: "emailAddress"
 *         },
 *         remote_user?: array{
 *             provider?: scalar|Param|null, // Resolved at compile time
 *             user?: scalar|Param|null, // Default: "REMOTE_USER"
 *         },
 *         jwt?: array{
 *             provider?: scalar|Param|null, // Default: null
 *             authenticator?: scalar|Param|null, // Default: "lexik_jwt_authentication.security.jwt_authenticator"
 *         },
 *         ezpublish_legacy_sso?: array<mixed>,
 *         login_link?: array{
 *             check_route?: scalar|Param|null, // Route that will validate the login link - e.g. "app_login_link_verify".
 *             check_post_only?: scalar|Param|null, // If true, only HTTP POST requests to "check_route" will be handled by the authenticator. // Default: false
 *             signature_properties?: list<scalar|Param|null>,
 *             lifetime?: int|Param, // The lifetime of the login link in seconds. // Default: 600
 *             max_uses?: int|Param|null, // Max number of times a login link can be used - null means unlimited within lifetime. // Default: null
 *             used_link_cache?: scalar|Param|null, // Cache service id used to expired links of max_uses is set. // Resolved at compile time
 *             success_handler?: scalar|Param|null, // A service id that implements Symfony\Component\Security\Http\Authentication\AuthenticationSuccessHandlerInterface. // Resolved at compile time
 *             failure_handler?: scalar|Param|null, // A service id that implements Symfony\Component\Security\Http\Authentication\AuthenticationFailureHandlerInterface. // Resolved at compile time
 *             provider?: scalar|Param|null, // The user provider to load users from. // Resolved at compile time
 *             secret?: Param|string|list<scalar|Param|null>,
 *             always_use_default_target_path?: bool|Param, // Default: false
 *             default_target_path?: scalar|Param|null, // Default: "/"
 *             login_path?: scalar|Param|null, // Default: "/login"
 *             target_path_parameter?: scalar|Param|null, // Default: "_target_path"
 *             use_referer?: bool|Param, // Default: false
 *             failure_path?: scalar|Param|null, // Default: null
 *             failure_forward?: bool|Param, // Default: false
 *             failure_path_parameter?: scalar|Param|null, // Default: "_failure_path"
 *         },
 *         oidc_login?: array{
 *             provider?: scalar|Param|null, // Resolved at compile time
 *             remember_me?: bool|Param, // Deprecated: Setting the "security.firewalls..oidc_login.remember_me.remember_me" configuration option has no effect and is deprecated. It will be removed in Symfony 9.0. // Default: true
 *             success_handler?: scalar|Param|null, // Resolved at compile time
 *             failure_handler?: scalar|Param|null, // Resolved at compile time
 *             check_path?: scalar|Param|null, // The firewall path where the OIDC provider redirects after authentication. Must match a redirect URI registered with the provider. A route is declared for this path by the "security.route_loader" service, which the application must import. A route name is accepted too, in which case no route is declared for it. // Resolved at compile time // Default: "/oidc/callback"
 *             use_forward?: bool|Param, // Resolved at compile time // Default: false
 *             login_path?: scalar|Param|null, // Default: "/login"
 *             always_use_default_target_path?: bool|Param, // Default: false
 *             default_target_path?: scalar|Param|null, // Default: "/"
 *             target_path_parameter?: scalar|Param|null, // Default: "_target_path"
 *             use_referer?: bool|Param, // Default: false
 *             failure_path?: scalar|Param|null, // Default: null
 *             failure_forward?: bool|Param, // Default: false
 *             failure_path_parameter?: scalar|Param|null, // Default: "_failure_path"
 *             provider_uri?: scalar|Param|null, // The OIDC Issuer URL (e.g. "https://accounts.example.com"). Used for .well-known/openid-configuration discovery unless "discovery_uri" is set.
 *             discovery_uri?: scalar|Param|null, // Absolute URL of the discovery document. The "issuer" it announces is still checked against "provider_uri". // Default: null
 *             http_client?: scalar|Param|null, // The id of the HttpClient service every call to the provider is made with: discovery, JWKS, token and UserInfo endpoints. Defaults to "http_client". A scoped client must scope the discovery host and every host the provider announces. // Resolved at compile time // Default: null
 *             client_id?: scalar|Param|null, // The OIDC client identifier.
 *             client_certificate?: Param|string|array{ // The TLS client certificate presented to the token and UserInfo endpoints.
 *                 certificate?: scalar|Param|null, // Path to the PEM file of the certificate.
 *                 key?: scalar|Param|null, // Path to the PEM file of the private key, when not in the certificate file. // Default: null
 *                 passphrase?: scalar|Param|null, // Passphrase of the private key. // Default: null
 *             },
 *             client_authentication?: Param|string|array{ // How the client authenticates at the token endpoint, which RFC 7591, Section 2 names in its "token_endpoint_auth_method" metadata. Set the method Symfony ships with its parameters, or the id of a service implementing "Symfony\Component\Security\Http\OAuth2\ClientAuthentication\ClientAuthenticationInterface" for a scheme it does not. Exactly one of them.
 *                 client_secret_basic?: scalar|Param|null, // Send the client secret as HTTP Basic credentials, the "client_secret_basic" method of RFC 6749, Section 2.3.1, which the RFC recommends. Takes the client secret.
 *                 client_secret_post?: scalar|Param|null, // Send the client secret in the body of the token request, the "client_secret_post" method of RFC 6749, Section 2.3.1. Takes the client secret. Use it for the providers that support nothing else.
 *                 none?: bool|Param, // Declare a public client (a SPA, a mobile or a native application), which holds no secret and relies on PKCE to protect the code exchange. It can disable neither PKCE nor the ID token signature check.
 *                 client_secret_jwt?: Param|string|array{ // Authenticate with a JWT assertion keyed with the client secret, the "client_secret_jwt" method of OIDC Core 1.0, Section 9. The secret keys an HMAC and is never sent, but the provider holds it too and could sign an assertion in the name of the client: prefer "private_key_jwt", which nobody but the client can sign. Takes the client secret, or a mapping to also set "algorithm" and "lifetime".
 *                     secret?: scalar|Param|null, // The client secret, whose octets key the HMAC. It must be at least as long as the digest the algorithm produces, which RFC 7518, Section 3.2 requires and the algorithm itself checks: 32 bytes for "HS256", 48 for "HS384", 64 for "HS512".
 *                     algorithm?: "HS256"|"HS384"|"HS512"|Param, // The MAC algorithm the assertion is signed with, which must be one your provider announces in "token_endpoint_auth_signing_alg_values_supported". // Default: "HS256"
 *                     lifetime?: int|Param, // How long an assertion is valid, in seconds. It is built for one request and sent right away, so keep it short: it is the window a provider that does not track the "jti" would accept a captured assertion in. // Default: 60
 *                     audience?: "issuer"|"token_endpoint"|Param, // The audience of the assertion: the issuer of the provider, or its token endpoint for a provider that refuses the issuer. // Resolved at compile time // Default: "issuer"
 *                 },
 *                 private_key_jwt?: Param|string|array{ // Authenticate with a JWT assertion signed with the private key of the client, the "private_key_jwt" method of OIDC Core 1.0, Section 9, and the one FAPI 2.0 asks for. The provider only holds the public half, registered as the client "jwks" or fetched from its "jwks_uri", so it learns nothing it could authenticate as the client with.
 *                     key?: scalar|Param|null, // JSON-encoded JWK of the private key the assertion is signed with. Give it a "kid" when the client publishes several keys, so that the provider knows which one verifies the signature without trying them all.
 *                     algorithm?: "RS256"|"RS384"|"RS512"|"ES256"|"ES384"|"ES512"|"PS256"|"PS384"|"PS512"|Param, // The signature algorithm the assertion is signed with, which must be one your provider announces in "token_endpoint_auth_signing_alg_values_supported". FAPI 2.0 asks for "PS256" or "ES256". // Default: "RS256"
 *                     lifetime?: int|Param, // How long an assertion is valid, in seconds. It is built for one request and sent right away, so keep it short: it is the window a provider that does not track the "jti" would accept a captured assertion in. // Default: 60
 *                     audience?: "issuer"|"token_endpoint"|Param, // The audience of the assertion: the issuer of the provider, or its token endpoint for a provider that refuses the issuer. // Resolved at compile time // Default: "issuer"
 *                 },
 *                 tls_client_auth?: bool|Param, // Authenticate with "client_certificate", issued by a certificate authority.
 *                 self_signed_tls_client_auth?: bool|Param, // Authenticate with "client_certificate", self-signed.
 *                 id?: scalar|Param|null, // The id of a service implementing "ClientAuthenticationInterface", for a scheme Symfony does not ship. The method it reports is only known once it is built, so the rules a public client cannot bend are then checked when a login starts on this firewall instead of while the container compiles. // Resolved at compile time
 *             },
 *             dpop?: Param|string|array{ // Binds the tokens the provider issues to a key held by this client (DPoP); a token the provider did not bind is refused.
 *                 key?: scalar|Param|null, // The private key the proofs are signed with, as a JSON-encoded JWK.
 *                 algorithm?: "ES256"|"ES384"|"ES512"|"PS256"|"PS384"|"PS512"|"RS256"|"RS384"|"RS512"|Param, // The algorithm the proofs are signed with, among the "dpop_signing_alg_values_supported" of the provider. // Default: "ES256"
 *             },
 *             scope?: list<scalar|Param|null>,
 *             start_path?: scalar|Param|null, // The path where the route loader declares a route that starts the flow by redirecting to the provider; link to it e.g. from the login page of a firewall offering several ways to log in. A route name is accepted too, in which case no route is declared for it. // Resolved at compile time // Default: "/oidc/start"
 *             discovery_cache_ttl?: int|Param, // TTL in seconds for caching the OIDC discovery configuration, and for the provider JWKS when it advertises no cache lifetime itself. // Default: 3600
 *             allowed_time_drift?: int|Param, // Allowed clock skew in seconds when validating ID token time claims. // Default: 0
 *             user_data_source?: "userinfo"|"id_token"|Param, // Where the user claims are read from: "userinfo" (default) fetches them from the UserInfo endpoint; "id_token" reads them from the validated ID token instead, for providers that put the requested claims there, some of which expose no UserInfo endpoint at all, which is then not required to be announced. // Resolved at compile time // Default: "userinfo"
 *             user_identifier_claim?: scalar|Param|null, // The claim the user identifier is read from. "sub" (default) is the only claim OIDC guarantees stable and unique for the user. Only pick another claim, e.g. "email", when the provider guarantees its value unique, verified and stable too: whoever controls the value of that claim at the provider owns the matching account here. // Default: "sub"
 *             id_token_signature?: array{
 *                 required?: bool|Param, // When true (default), the ID token signature is verified against the provider JWKS. Setting it to false decodes the ID token without verifying it, which OIDC Core 1.0, Section 3.1.3.7, item 6 only allows because the token comes from the token endpoint over TLS: it is then only as safe as the TLS verification of the HTTP client used for that request, so never turn it off with a client configured with "verify_peer: false" or "verify_host: false", nor behind a TLS-terminating proxy. A public client, whose "client_authentication" reports the "none" method, cannot turn it off at all. // Resolved at compile time // Default: true
 *                 algorithms?: list<scalar|Param|null>,
 *                 enforce_key_usage_verification?: bool|Param, // When enabled (default), only keys explicitly designated for signature (via "use":"sig" or a "key_ops" entry containing "sign"/"verify") are accepted. When disabled, keys without any usage designation are also accepted; keys explicitly restricted to encryption are still rejected. // Default: true
 *             },
 *             pkce?: array{
 *                 enabled?: bool|Param, // Whether to use PKCE (Proof Key for Code Exchange, RFC 7636), which any current provider should support; only disable it for one that rejects the "code_challenge" parameter. A public client, whose "client_authentication" reports the "none" method, cannot disable it at all. // Default: true
 *                 method?: "S256"|"plain"|Param, // The PKCE code challenge method. RFC 7636, Section 4.2 mandates "S256" for every client able to compute it, so only ever pick "plain" for a provider that supports nothing else. // Default: "S256"
 *             },
 *             max_age?: int|Param, // Maximum elapsed seconds since the end-user authentication, sent as the "max_age" authorization parameter; the ID token must then carry an "auth_time" claim, which is checked against this value, "allowed_time_drift" included.
 *             authorization_params?: array<scalar|Param|null>,
 *             refresh_access_token?: bool|array{ // Renew the access token with the refresh token grant of RFC 6749, Section 6, so that it stays usable to call an API on behalf of the logged-in user. The provider only issues a refresh token when it was asked for one, e.g. with the "offline_access" scope, and the renewal needs the "expires_in" it is optional for the provider to report. Whether this is enabled or not, the tokens are held as the "oauth2_refresh_token", "oauth2_access_token" and "oauth2_access_token_expires_at" attributes of the security token, and the "security.authenticator.oidc_login.token_refresher.<firewall>" service renews them on demand. A provider rotating refresh tokens expects the previous one never to be replayed, which a session handler locking the session guarantees, and the default one does.
 *                 enabled?: bool|Param, // Resolved at compile time // Default: false
 *                 leeway?: int|Param, // How many seconds before its expiry the access token is renewed, so that one handed to a call in flight does not expire on the way. // Default: 30
 *             },
 *             enable_end_session?: bool|Param, // Enable RP-Initiated Logout via the OIDC end_session_endpoint. // Resolved at compile time // Default: false
 *             post_logout_redirect_path?: scalar|Param|null, // Path or route to redirect to after OIDC logout. // Default: "/"
 *             backchannel_logout?: bool|array{ // Accept the logout tokens the OIDC provider posts when one of its sessions ends.
 *                 enabled?: bool|Param, // Resolved at compile time // Default: false
 *                 path?: scalar|Param|null, // Path where the OIDC provider posts its logout tokens. // Resolved at compile time // Default: "/oidc/backchannel-logout"
 *                 cache?: scalar|Param|null, // Id of the cache pool remembering the ended provider sessions, shared by every server of the application. // Resolved at compile time // Default: "cache.security"
 *                 lifetime?: int|Param, // How long an ended provider session is remembered, in seconds; at least how long a session can stay idle. // Default: 86400
 *             },
 *         },
 *         form_login?: array{
 *             provider?: scalar|Param|null, // Resolved at compile time
 *             remember_me?: bool|Param, // Deprecated: Setting the "security.firewalls..form_login.remember_me.remember_me" configuration option has no effect and is deprecated. It will be removed in Symfony 9.0. // Default: true
 *             success_handler?: scalar|Param|null, // Resolved at compile time
 *             failure_handler?: scalar|Param|null, // Resolved at compile time
 *             check_path?: scalar|Param|null, // Resolved at compile time // Default: "/login_check"
 *             use_forward?: bool|Param, // Resolved at compile time // Default: false
 *             login_path?: scalar|Param|null, // Default: "/login"
 *             username_parameter?: scalar|Param|null, // Default: "_username"
 *             password_parameter?: scalar|Param|null, // Default: "_password"
 *             csrf_parameter?: scalar|Param|null, // Default: "_csrf_token"
 *             csrf_token_id?: scalar|Param|null, // Default: "authenticate"
 *             enable_csrf?: bool|Param, // Default: false
 *             post_only?: bool|Param, // Default: true
 *             form_only?: bool|Param, // Default: false
 *             always_use_default_target_path?: bool|Param, // Default: false
 *             default_target_path?: scalar|Param|null, // Default: "/"
 *             target_path_parameter?: scalar|Param|null, // Default: "_target_path"
 *             use_referer?: bool|Param, // Default: false
 *             failure_path?: scalar|Param|null, // Default: null
 *             failure_forward?: bool|Param, // Default: false
 *             failure_path_parameter?: scalar|Param|null, // Default: "_failure_path"
 *         },
 *         form_login_ldap?: array{
 *             provider?: scalar|Param|null, // Resolved at compile time
 *             remember_me?: bool|Param, // Deprecated: Setting the "security.firewalls..form_login_ldap.remember_me.remember_me" configuration option has no effect and is deprecated. It will be removed in Symfony 9.0. // Default: true
 *             success_handler?: scalar|Param|null, // Resolved at compile time
 *             failure_handler?: scalar|Param|null, // Resolved at compile time
 *             check_path?: scalar|Param|null, // Resolved at compile time // Default: "/login_check"
 *             use_forward?: bool|Param, // Resolved at compile time // Default: false
 *             login_path?: scalar|Param|null, // Default: "/login"
 *             username_parameter?: scalar|Param|null, // Default: "_username"
 *             password_parameter?: scalar|Param|null, // Default: "_password"
 *             csrf_parameter?: scalar|Param|null, // Default: "_csrf_token"
 *             csrf_token_id?: scalar|Param|null, // Default: "authenticate"
 *             enable_csrf?: bool|Param, // Default: false
 *             post_only?: bool|Param, // Default: true
 *             form_only?: bool|Param, // Default: false
 *             always_use_default_target_path?: bool|Param, // Default: false
 *             default_target_path?: scalar|Param|null, // Default: "/"
 *             target_path_parameter?: scalar|Param|null, // Default: "_target_path"
 *             use_referer?: bool|Param, // Default: false
 *             failure_path?: scalar|Param|null, // Default: null
 *             failure_forward?: bool|Param, // Default: false
 *             failure_path_parameter?: scalar|Param|null, // Default: "_failure_path"
 *             service?: scalar|Param|null, // Resolved at compile time // Default: "ldap"
 *             dn_string?: scalar|Param|null, // Default: "{user_identifier}"
 *             query_string?: scalar|Param|null,
 *             search_dn?: scalar|Param|null, // Default: ""
 *             search_password?: scalar|Param|null, // Default: ""
 *             ldap_users_only?: bool|Param, // Only bind users of class "Symfony\Component\Ldap\Security\LdapUser" against the LDAP server, and leave any other user to the regular password checker. // Resolved at compile time // Default: false
 *         },
 *         json_login?: array{
 *             provider?: scalar|Param|null, // Resolved at compile time
 *             remember_me?: bool|Param, // Deprecated: Setting the "security.firewalls..json_login.remember_me.remember_me" configuration option has no effect and is deprecated. It will be removed in Symfony 9.0. // Default: true
 *             success_handler?: scalar|Param|null, // Resolved at compile time
 *             failure_handler?: scalar|Param|null, // Resolved at compile time
 *             check_path?: scalar|Param|null, // Resolved at compile time // Default: "/login_check"
 *             use_forward?: bool|Param, // Resolved at compile time // Default: false
 *             login_path?: scalar|Param|null, // Default: "/login"
 *             username_path?: scalar|Param|null, // Default: "username"
 *             password_path?: scalar|Param|null, // Default: "password"
 *         },
 *         json_login_ldap?: array{
 *             provider?: scalar|Param|null, // Resolved at compile time
 *             remember_me?: bool|Param, // Deprecated: Setting the "security.firewalls..json_login_ldap.remember_me.remember_me" configuration option has no effect and is deprecated. It will be removed in Symfony 9.0. // Default: true
 *             success_handler?: scalar|Param|null, // Resolved at compile time
 *             failure_handler?: scalar|Param|null, // Resolved at compile time
 *             check_path?: scalar|Param|null, // Resolved at compile time // Default: "/login_check"
 *             use_forward?: bool|Param, // Resolved at compile time // Default: false
 *             login_path?: scalar|Param|null, // Default: "/login"
 *             username_path?: scalar|Param|null, // Default: "username"
 *             password_path?: scalar|Param|null, // Default: "password"
 *             service?: scalar|Param|null, // Resolved at compile time // Default: "ldap"
 *             dn_string?: scalar|Param|null, // Default: "{user_identifier}"
 *             query_string?: scalar|Param|null,
 *             search_dn?: scalar|Param|null, // Default: ""
 *             search_password?: scalar|Param|null, // Default: ""
 *             ldap_users_only?: bool|Param, // Only bind users of class "Symfony\Component\Ldap\Security\LdapUser" against the LDAP server, and leave any other user to the regular password checker. // Resolved at compile time // Default: false
 *         },
 *         access_token?: array{
 *             provider?: scalar|Param|null, // Resolved at compile time
 *             remember_me?: bool|Param, // Deprecated: Setting the "security.firewalls..access_token.remember_me.remember_me" configuration option has no effect and is deprecated. It will be removed in Symfony 9.0. // Default: true
 *             success_handler?: scalar|Param|null, // Resolved at compile time
 *             failure_handler?: scalar|Param|null, // Resolved at compile time
 *             realm?: scalar|Param|null, // Default: null
 *             token_extractors?: Param|string|list<scalar|Param|null>,
 *             token_handler?: Param|string|array{
 *                 id?: scalar|Param|null, // Resolved at compile time
 *                 oidc_user_info?: Param|string|array{
 *                     base_uri?: scalar|Param|null, // Base URI of the userinfo endpoint on the OIDC server, or the OIDC server URI to use the discovery (require "discovery" to be configured). The latter must end with a slash when it has a path, as the discovery path is resolved against it as a relative URL.
 *                     discovery?: array{ // Enable the OIDC discovery.
 *                         cache?: array{
 *                             id?: scalar|Param|null, // Cache service id to use to cache the OIDC discovery configuration. // Resolved at compile time // Default: "cache.security.discovery"
 *                         },
 *                     },
 *                     claim?: scalar|Param|null, // Claim which contains the user identifier (e.g. sub, email, etc.). // Default: "sub"
 *                     client?: scalar|Param|null, // HttpClient service id to use to call the OIDC server. // Resolved at compile time
 *                 },
 *                 oidc?: array{
 *                     discovery?: array{ // Enable the OIDC discovery.
 *                         base_uri?: Param|string|list<scalar|Param|null>,
 *                         cache?: array{
 *                             id?: scalar|Param|null, // Cache service id to use to cache the OIDC discovery configuration. // Resolved at compile time // Default: "cache.security.discovery"
 *                         },
 *                         enforce_key_usage_verification?: bool|Param, // When enabled (default), only keys explicitly designated for signature (via "use":"sig" or a "key_ops" entry containing "sign"/"verify") are accepted. When disabled, keys without any usage designation are also accepted; keys explicitly restricted to encryption are still rejected. // Default: true
 *                         check_issuer?: bool|null|array<string|Param>,
 *                     },
 *                     claim?: scalar|Param|null, // Claim which contains the user identifier (e.g.: sub, email..). // Default: "sub"
 *                     audience?: Param|string|list<scalar|Param|null>,
 *                     issuers?: list<scalar|Param|null>,
 *                     algorithms?: list<scalar|Param|null>,
 *                     keyset?: scalar|Param|null, // JSON-encoded JWKSet used to sign the token (must contain a list of valid public keys).
 *                     encryption?: bool|array{
 *                         enabled?: bool|Param, // Resolved at compile time // Default: false
 *                         enforce?: bool|Param, // When enabled, the token shall be encrypted. // Default: false
 *                         algorithms?: list<scalar|Param|null>,
 *                         keyset?: scalar|Param|null, // JSON-encoded JWKSet used to decrypt the token (must contain a list of valid private keys).
 *                     },
 *                     allowed_time_drift?: int|Param, // Allowed time drift in seconds for token validation (iat, nbf, exp claims). // Default: 0
 *                     enforce_at_jwt_type?: bool|Param|null, // When enabled, the "typ" header of the token must be "at+jwt" or "application/at+jwt", as RFC 9068 requires from a JWT access token. This rejects the ID tokens issued for the same audience. Disable it only for providers that do not follow the profile. Defaults to false in 8.2 and to true as of 9.0. // Default: null
 *                 },
 *                 cas?: array{
 *                     validation_url?: scalar|Param|null, // CAS server validation URL
 *                     prefix?: scalar|Param|null, // CAS prefix // Default: "cas"
 *                     http_client?: scalar|Param|null, // HTTP Client service // Resolved at compile time // Default: null
 *                 },
 *                 oauth2?: Param|string|array{
 *                     http_client?: scalar|Param|null, // HttpClient service id the introspection endpoint is called with. Declare it as a scoped client whose "base_uri" is the introspection endpoint of your authorization server and whose "auth_basic" holds the credentials it authenticates with. Those are sent as given, where the "client_secret_basic" of RFC 6749 §2.3.1 form-urlencodes both halves, so encode a client id or a secret holding a colon, a plus or a space yourself. // Resolved at compile time
 *                     audience?: Param|string|list<scalar|Param|null>,
 *                     issuer?: scalar|Param|null, // Identifier of the authorization server, checked against the "iss" of the introspection response. // Default: null
 *                     claim?: scalar|Param|null, // Claim which contains the user identifier (e.g.: sub, username, email...). Defaults to "sub", falling back to "username". // Default: null
 *                     allowed_time_drift?: int|Param, // Allowed time drift in seconds when validating the "iat", "nbf" and "exp" of the introspection response. // Default: 0
 *                     cache?: array{ // Cache the introspection responses of active tokens, never beyond their "exp".
 *                         id?: scalar|Param|null, // Cache service id to use to cache the introspection responses. // Resolved at compile time
 *                         ttl?: int|Param, // Maximum lifetime in seconds of a cached introspection response. The shorter it is, the sooner a revoked token stops being accepted. // Default: 60
 *                     },
 *                     response_signature?: bool|array{ // Ask the authorization server for a signed introspection response (RFC 9701) and verify it.
 *                         enabled?: bool|Param, // Resolved at compile time // Default: false
 *                         enforce?: bool|Param, // When enabled (default), a plain JSON introspection response is refused. // Default: true
 *                         algorithms?: list<scalar|Param|null>,
 *                         discovery?: bool|array{ // Read the keys the introspection response is verified against from the RFC 8414 metadata of the authorization server, whose URL is derived from the "issuer" this handler already declares. Only the "jwks_uri" is read from it: which algorithms are accepted stays declared here, so that an authorization server cannot widen it by announcing more.
 *                             enabled?: bool|Param, // Resolved at compile time // Default: false
 *                             cache?: array{
 *                                 id?: scalar|Param|null, // Cache service id the metadata document and the keys it points at are stored in. // Resolved at compile time // Default: "cache.security.discovery"
 *                             },
 *                         },
 *                         keyset?: scalar|Param|null, // JSON-encoded JWKSet holding the public keys of your authorization server, the ones it announces at its "jwks_uri", which the introspection response is verified against. // Default: null
 *                     },
 *                 },
 *             },
 *             resource_metadata?: array{ // Declaring this node serves the RFC 9728 protected resource metadata document of the firewall at "/.well-known/oauth-protected-resource" and advertises its URL in the "resource_metadata" parameter of the "WWW-Authenticate" header, which is how a client discovers where to get a token this firewall accepts. The route is declared by the "security.route_loader" service, which the application must import. Make sure the route is reachable without a token.
 *                 resource?: scalar|Param|null, // The resource identifier of this firewall: an HTTPS URL without a fragment (e.g. "https://example.com/api"), read when the container is compiled, or a path (e.g. "/api") resolved against the origin of the request. Its path is inserted after the well-known path, as RFC 9728, Section 3.1 prescribes. Defaults to the origin of the request, which is what a firewall covering a whole application wants. // Resolved at compile time // Default: null
 *                 authorization_servers?: Param|string|list<scalar|Param|null>,
 *                 jwks_uri?: scalar|Param|null, // URL of the JWK Set holding the keys this resource signs its own responses with. Unrelated to the keys the access tokens are verified against, which belong to the authorization server. // Default: null
 *                 scopes_supported?: Param|string|list<scalar|Param|null>,
 *                 bearer_methods_supported?: Param|string|list<"header"|"body"|"query"|Param>,
 *                 resource_name?: scalar|Param|null, // Human-readable name of this resource, meant to be displayed to the end user. // Default: null
 *                 resource_documentation?: scalar|Param|null, // URL of the developer documentation of this resource. // Default: null
 *                 resource_policy_uri?: scalar|Param|null, // URL of the policy telling how the client may use the data this resource exposes. // Default: null
 *                 resource_tos_uri?: scalar|Param|null, // URL of the terms of service of this resource. // Default: null
 *             },
 *             dpop?: bool|array{ // Accepts only the access tokens bound to a key the request proves it holds (DPoP), presented under the "DPoP" scheme.
 *                 enabled?: bool|Param, // Resolved at compile time // Default: false
 *                 algorithms?: list<scalar|Param|null>,
 *                 cache?: scalar|Param|null, // The cache pool proofs are remembered in to refuse a replay, shared by all the instances of the application. // Resolved at compile time // Default: "cache.security"
 *                 proof_lifetime?: int|Param, // How long a proof is accepted after its "iat", in seconds. // Default: 60
 *                 allowed_time_drift?: int|Param, // Allowed time drift in seconds for the "iat" of a proof, both ways. // Default: 5
 *             },
 *         },
 *         http_basic?: array{
 *             provider?: scalar|Param|null, // Resolved at compile time
 *             realm?: scalar|Param|null, // Default: "Secured Area"
 *         },
 *         http_basic_ldap?: array{
 *             provider?: scalar|Param|null, // Resolved at compile time
 *             realm?: scalar|Param|null, // Default: "Secured Area"
 *             service?: scalar|Param|null, // Resolved at compile time // Default: "ldap"
 *             dn_string?: scalar|Param|null, // Default: "{user_identifier}"
 *             query_string?: scalar|Param|null,
 *             search_dn?: scalar|Param|null, // Default: ""
 *             search_password?: scalar|Param|null, // Default: ""
 *             ldap_users_only?: bool|Param, // Only bind users of class "Symfony\Component\Ldap\Security\LdapUser" against the LDAP server, and leave any other user to the regular password checker. // Resolved at compile time // Default: false
 *         },
 *         remember_me?: array{
 *             secret?: Param|string|list<scalar|Param|null>,
 *             service?: scalar|Param|null, // Resolved at compile time
 *             user_providers?: Param|string|list<scalar|Param|null>,
 *             catch_exceptions?: bool|Param, // Default: true
 *             signature_properties?: list<scalar|Param|null>,
 *             token_provider?: Param|string|array{
 *                 service?: scalar|Param|null, // The service ID of a custom remember-me token provider. // Resolved at compile time
 *                 doctrine?: bool|array{
 *                     enabled?: bool|Param, // Resolved at compile time // Default: false
 *                     connection?: scalar|Param|null, // Resolved at compile time // Default: null
 *                 },
 *             },
 *             token_verifier?: scalar|Param|null, // The service ID of a custom rememberme token verifier. // Resolved at compile time
 *             name?: scalar|Param|null, // Default: "REMEMBERME"
 *             lifetime?: int|Param, // Default: 31536000
 *             path?: scalar|Param|null, // Default: "/"
 *             domain?: scalar|Param|null, // Default: null
 *             secure?: true|false|"auto"|Param, // Defaults to the value of "framework.session.cookie_secure", or to "auto". // Resolved at compile time
 *             httponly?: bool|Param, // Default: true
 *             samesite?: null|"lax"|"strict"|"none"|Param, // Defaults to the value of "framework.session.cookie_samesite", or to "lax".
 *             always_remember_me?: bool|Param, // Default: false
 *             remember_me_parameter?: scalar|Param|null, // Default: "_remember_me"
 *         },
 *     }>,
 *     access_control?: list<array{ // Default: []
 *         request_matcher?: scalar|Param|null, // Resolved at compile time // Default: null
 *         requires_channel?: scalar|Param|null, // Default: null
 *         path?: scalar|Param|null, // Use the urldecoded format. // Default: null
 *         host?: scalar|Param|null, // Default: null
 *         port?: int|Param|null, // Resolved at compile time // Default: null
 *         ips?: Param|string|list<scalar|Param|null>,
 *         attributes?: array<scalar|Param|null>,
 *         route?: scalar|Param|null, // Default: null
 *         methods?: Param|string|list<scalar|Param|null>,
 *         allow_if?: scalar|Param|null, // Default: null
 *         roles?: Param|string|list<scalar|Param|null>,
 *     }>,
 *     role_hierarchy?: array<Param|string|list<scalar|Param|null>>,
 * }
 * @psalm-type TwigConfig = array{
 *     form_themes?: list<scalar|Param|null>,
 *     globals?: array<array{ // Default: []
 *         id?: scalar|Param|null, // Resolved at compile time
 *         type?: scalar|Param|null, // Resolved at compile time
 *         value?: mixed,
 *         ...<string, mixed>
 *     }>,
 *     autoescape_service?: scalar|Param|null, // Resolved at compile time // Default: null
 *     autoescape_service_method?: scalar|Param|null, // Default: null
 *     cache?: scalar|Param|null, // Resolved at compile time // Default: true
 *     charset?: scalar|Param|null, // Default: "%kernel.charset%"
 *     debug?: bool|Param, // Resolved at compile time // Default: "%kernel.debug%"
 *     strict_variables?: bool|Param, // Default: "%kernel.debug%"
 *     auto_reload?: scalar|Param|null, // Resolved at compile time
 *     optimizations?: int|Param,
 *     default_path?: scalar|Param|null, // The default path used to load templates. // Resolved at compile time // Default: "%kernel.project_dir%/templates"
 *     file_name_pattern?: Param|string|list<scalar|Param|null>,
 *     paths?: array<mixed>,
 *     date?: array{ // The default format options used by the date filter.
 *         format?: scalar|Param|null, // Default: "F j, Y H:i"
 *         interval_format?: scalar|Param|null, // Default: "%d days"
 *         timezone?: scalar|Param|null, // The timezone used when formatting dates, when set to null, the timezone returned by date_default_timezone_get() is used. // Default: null
 *     },
 *     number_format?: array{ // The default format options for the number_format filter.
 *         decimals?: int|Param, // Default: 0
 *         decimal_point?: scalar|Param|null, // Default: "."
 *         thousands_separator?: scalar|Param|null, // Default: ","
 *     },
 *     mailer?: array{
 *         html_to_text_converter?: scalar|Param|null, // A service implementing the "Symfony\Component\Mime\HtmlToTextConverter\HtmlToTextConverterInterface". // Resolved at compile time // Default: null
 *     },
 * }
 * @psalm-type WebProfilerConfig = array{
 *     toolbar?: bool|array{ // Profiler toolbar configuration
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         ajax_replace?: bool|Param, // Replace toolbar on AJAX requests // Default: false
 *     },
 *     intercept_redirects?: bool|Param, // Resolved at compile time // Default: false
 *     excluded_ajax_paths?: scalar|Param|null, // Default: "^/((index|app(_[\\w]+)?)\\.php/)?_wdt"
 * }
 * @psalm-type MonologConfig = array{
 *     use_microseconds?: scalar|Param|null, // Default: true
 *     timezone?: string|Param|null, // The timezone used for the timestamp of every log record (e.g. "UTC" or "Europe/Paris"). Defaults to the PHP default timezone. // Default: null
 *     channels?: list<scalar|Param|null>,
 *     handlers?: array<array{ // Default: []
 *         type?: scalar|Param|null,
 *         id?: scalar|Param|null,
 *         enabled?: bool|Param, // Default: true
 *         priority?: scalar|Param|null, // Default: 0
 *         level?: scalar|Param|null, // Default: "DEBUG"
 *         bubble?: bool|Param, // Default: true
 *         interactive_only?: bool|Param, // Default: false
 *         app_name?: scalar|Param|null, // Default: null
 *         include_stacktraces?: bool|Param, // Default: false
 *         base_path?: scalar|Param|null, // Default: null
 *         process_psr_3_messages?: array{
 *             enabled?: bool|Param|null, // Default: null
 *             date_format?: scalar|Param|null,
 *             remove_used_context_fields?: bool|Param,
 *             ...<string, mixed>
 *         },
 *         path?: scalar|Param|null, // Default: "%kernel.logs_dir%/%kernel.environment%.log"
 *         file_permission?: scalar|Param|null, // Default: null
 *         use_locking?: bool|Param, // Default: false
 *         filename_format?: scalar|Param|null, // Default: "{filename}-{date}"
 *         date_format?: scalar|Param|null, // Default: "Y-m-d"
 *         ident?: scalar|Param|null, // Default: "php"
 *         logopts?: scalar|Param|null, // Default: 1
 *         facility?: scalar|Param|null, // Default: "user"
 *         max_files?: scalar|Param|null, // Default: 0
 *         action_level?: scalar|Param|null, // Default: "WARNING"
 *         activation_strategy?: scalar|Param|null, // Default: null
 *         stop_buffering?: bool|Param, // Default: true
 *         passthru_level?: scalar|Param|null, // Default: null
 *         excluded_http_codes?: list<array{ // Default: []
 *             code?: scalar|Param|null,
 *             urls?: list<scalar|Param|null>,
 *         }>,
 *         accepted_levels?: list<scalar|Param|null>,
 *         min_level?: scalar|Param|null, // Default: "DEBUG"
 *         max_level?: scalar|Param|null, // Default: "EMERGENCY"
 *         buffer_size?: scalar|Param|null, // Default: 0
 *         flush_on_overflow?: bool|Param, // Default: false
 *         handler?: scalar|Param|null,
 *         url?: scalar|Param|null,
 *         exchange?: scalar|Param|null,
 *         exchange_name?: scalar|Param|null, // Default: "log"
 *         channel?: scalar|Param|null, // Default: null
 *         bot_name?: scalar|Param|null, // Default: "Monolog"
 *         use_attachment?: scalar|Param|null, // Default: true
 *         use_short_attachment?: scalar|Param|null, // Default: false
 *         include_extra?: scalar|Param|null, // Default: false
 *         icon_emoji?: scalar|Param|null, // Default: null
 *         webhook_url?: scalar|Param|null,
 *         exclude_fields?: list<scalar|Param|null>,
 *         token?: scalar|Param|null,
 *         region?: scalar|Param|null,
 *         source?: scalar|Param|null,
 *         use_ssl?: bool|Param, // Default: true
 *         user?: mixed,
 *         title?: scalar|Param|null, // Default: null
 *         host?: scalar|Param|null, // Default: null
 *         port?: scalar|Param|null, // Default: 514
 *         rfc?: scalar|Param|null, // Default: 1
 *         config?: list<scalar|Param|null>,
 *         members?: list<scalar|Param|null>,
 *         connection_string?: scalar|Param|null,
 *         timeout?: scalar|Param|null,
 *         time?: scalar|Param|null, // Default: 60
 *         deduplication_level?: scalar|Param|null, // Default: 400
 *         store?: scalar|Param|null, // Default: null
 *         connection_timeout?: scalar|Param|null,
 *         persistent?: bool|Param,
 *         message_type?: scalar|Param|null, // Default: 0
 *         expand_newlines?: bool|Param, // Default: false
 *         parse_mode?: scalar|Param|null, // Default: null
 *         disable_webpage_preview?: bool|Param|null, // Default: null
 *         disable_notification?: bool|Param|null, // Default: null
 *         split_long_messages?: bool|Param, // Default: false
 *         delay_between_messages?: bool|Param, // Default: false
 *         topic?: int|Param|null, // Default: null
 *         factor?: int|Param, // Default: 1
 *         tags?: Param|string|list<scalar|Param|null>,
 *         console_formatter_options?: mixed, // Default: []
 *         formatter?: scalar|Param|null,
 *         nested?: bool|Param, // Default: false
 *         publisher?: Param|string|array{
 *             id?: scalar|Param|null,
 *             hostname?: scalar|Param|null,
 *             port?: scalar|Param|null, // Default: 12201
 *             chunk_size?: scalar|Param|null, // Default: 1420
 *             encoder?: "json"|"compressed_json"|Param,
 *         },
 *         mongodb?: Param|string|array{
 *             id?: scalar|Param|null, // ID of a MongoDB\Client service
 *             uri?: scalar|Param|null,
 *             username?: scalar|Param|null,
 *             password?: scalar|Param|null,
 *             database?: scalar|Param|null, // Default: "monolog"
 *             collection?: scalar|Param|null, // Default: "logs"
 *         },
 *         elasticsearch?: Param|string|array{
 *             id?: scalar|Param|null,
 *             hosts?: list<scalar|Param|null>,
 *             host?: scalar|Param|null,
 *             port?: scalar|Param|null, // Default: 9200
 *             transport?: scalar|Param|null, // Default: "Http"
 *             user?: scalar|Param|null, // Default: null
 *             password?: scalar|Param|null, // Default: null
 *         },
 *         index?: scalar|Param|null, // Default: "monolog"
 *         document_type?: scalar|Param|null, // Default: "logs"
 *         ignore_error?: scalar|Param|null, // Default: false
 *         redis?: Param|string|array{
 *             id?: scalar|Param|null,
 *             host?: scalar|Param|null,
 *             password?: scalar|Param|null, // Default: null
 *             port?: scalar|Param|null, // Default: 6379
 *             database?: scalar|Param|null, // Default: 0
 *             key_name?: scalar|Param|null, // Default: "monolog_redis"
 *         },
 *         predis?: Param|string|array{ // Deprecated: The "predis" option is deprecated and ignored, use the "redis" option to configure the Predis client.
 *             id?: scalar|Param|null,
 *             host?: scalar|Param|null,
 *         },
 *         from_email?: scalar|Param|null,
 *         to_email?: Param|string|list<scalar|Param|null>,
 *         subject?: scalar|Param|null,
 *         content_type?: scalar|Param|null, // Default: null
 *         headers?: list<scalar|Param|null>,
 *         parameters?: list<scalar|Param|null>,
 *         mailer?: scalar|Param|null, // Default: null
 *         email_prototype?: Param|string|array{
 *             id?: scalar|Param|null,
 *             method?: scalar|Param|null, // Default: null
 *         },
 *         verbosity_levels?: array{
 *             VERBOSITY_QUIET?: scalar|Param|null, // Default: "ERROR"
 *             VERBOSITY_NORMAL?: scalar|Param|null, // Default: "WARNING"
 *             VERBOSITY_VERBOSE?: scalar|Param|null, // Default: "NOTICE"
 *             VERBOSITY_VERY_VERBOSE?: scalar|Param|null, // Default: "INFO"
 *             VERBOSITY_DEBUG?: scalar|Param|null, // Default: "DEBUG"
 *         },
 *         channels?: Param|string|array{
 *             type?: scalar|Param|null,
 *             elements?: list<scalar|Param|null>,
 *             ...<string, mixed>
 *         },
 *     }>,
 * }
 * @psalm-type WebpackEncoreConfig = array{
 *     output_path?: scalar|Param|null, // The path where Encore is building the assets - i.e. Encore.setOutputPath()
 *     crossorigin?: false|"anonymous"|"use-credentials"|Param, // crossorigin value when Encore.enableIntegrityHashes() is used, can be false (default), anonymous or use-credentials // Default: false
 *     preload?: bool|Param, // preload all rendered script and link tags automatically via the http2 Link header. // Default: false
 *     cache?: bool|Param, // Enable caching of the entry point file(s) // Default: false
 *     strict_mode?: bool|Param, // Throw an exception if the entrypoints.json file is missing or an entry is missing from the data // Default: true
 *     builds?: array<scalar|Param|null>,
 *     script_attributes?: array<scalar|Param|null>,
 *     link_attributes?: array<scalar|Param|null>,
 * }
 * @psalm-type DebugConfig = array{
 *     max_items?: int|Param, // Max number of displayed items past the first level, -1 means no limit. // Default: 2500
 *     min_depth?: int|Param, // Minimum tree depth to clone all the items, 1 is default. // Default: 1
 *     max_string_length?: int|Param, // Max length of displayed strings, -1 means no limit. // Default: -1
 *     dump_destination?: scalar|Param|null, // A stream URL where dumps should be written to. // Resolved at compile time // Default: null
 *     theme?: "dark"|"light"|Param, // Changes the color of the dump() output when rendered directly on the templating. "dark" (default) or "light". // Default: "dark"
 * }
 * @psalm-type DoctrineConfig = array{
 *     dbal?: array{
 *         default_connection?: scalar|Param|null,
 *         types?: array<Param|string|array{ // Default: []
 *             class?: scalar|Param|null,
 *         }>,
 *         driver_schemes?: array<scalar|Param|null>,
 *         connections?: array<array{ // Default: []
 *             url?: scalar|Param|null, // A URL with connection information; any parameter value parsed from this string will override explicitly set parameters
 *             dbname?: scalar|Param|null,
 *             host?: scalar|Param|null, // Defaults to "localhost" at runtime.
 *             port?: scalar|Param|null, // Defaults to null at runtime.
 *             user?: scalar|Param|null, // Defaults to "root" at runtime.
 *             password?: scalar|Param|null, // Defaults to null at runtime.
 *             dbname_suffix?: scalar|Param|null, // Adds the given suffix to the configured database name, this option has no effects for the SQLite platform
 *             application_name?: scalar|Param|null,
 *             charset?: scalar|Param|null,
 *             path?: scalar|Param|null,
 *             memory?: bool|Param,
 *             unix_socket?: scalar|Param|null, // The unix socket to use for MySQL
 *             persistent?: bool|Param, // True to use as persistent connection for the ibm_db2 driver
 *             protocol?: scalar|Param|null, // The protocol to use for the ibm_db2 driver (default to TCPIP if omitted)
 *             service?: bool|Param, // True to use SERVICE_NAME as connection parameter instead of SID for Oracle
 *             servicename?: scalar|Param|null, // Overrules dbname parameter if given and used as SERVICE_NAME or SID connection parameter for Oracle depending on the service parameter.
 *             sessionMode?: scalar|Param|null, // The session mode to use for the oci8 driver
 *             server?: scalar|Param|null, // The name of a running database server to connect to for SQL Anywhere.
 *             default_dbname?: scalar|Param|null, // Override the default database (postgres) to connect to for PostgreSQL connection.
 *             sslmode?: scalar|Param|null, // Determines whether or with what priority a SSL TCP/IP connection will be negotiated with the server for PostgreSQL.
 *             sslrootcert?: scalar|Param|null, // The name of a file containing SSL certificate authority (CA) certificate(s). If the file exists, the server's certificate will be verified to be signed by one of these authorities.
 *             sslcert?: scalar|Param|null, // The path to the SSL client certificate file for PostgreSQL.
 *             sslkey?: scalar|Param|null, // The path to the SSL client key file for PostgreSQL.
 *             sslcrl?: scalar|Param|null, // The file name of the SSL certificate revocation list for PostgreSQL.
 *             pooled?: bool|Param, // True to use a pooled server with the oci8/pdo_oracle driver
 *             MultipleActiveResultSets?: bool|Param, // Configuring MultipleActiveResultSets for the pdo_sqlsrv driver
 *             instancename?: scalar|Param|null, // Optional parameter, complete whether to add the INSTANCE_NAME parameter in the connection. It is generally used to connect to an Oracle RAC server to select the name of a particular instance.
 *             connectstring?: scalar|Param|null, // Complete Easy Connect connection descriptor, see https://docs.oracle.com/database/121/NETAG/naming.htm.When using this option, you will still need to provide the user and password parameters, but the other parameters will no longer be used. Note that when using this parameter, the getHost and getPort methods from Doctrine\DBAL\Connection will no longer function as expected.
 *             driver?: scalar|Param|null, // Default: "pdo_mysql"
 *             auto_commit?: bool|Param,
 *             schema_filter?: scalar|Param|null,
 *             logging?: bool|Param, // Default: true
 *             profiling?: bool|Param, // Default: true
 *             profiling_collect_backtrace?: bool|Param, // Enables collecting backtraces when profiling is enabled // Default: false
 *             profiling_collect_schema_errors?: bool|Param, // Enables collecting schema errors when profiling is enabled // Default: true
 *             server_version?: scalar|Param|null,
 *             idle_connection_ttl?: int|Param, // Default: 600
 *             driver_class?: scalar|Param|null,
 *             wrapper_class?: scalar|Param|null,
 *             keep_replica?: bool|Param,
 *             options?: array<mixed>,
 *             mapping_types?: array<scalar|Param|null>,
 *             default_table_options?: array<scalar|Param|null>,
 *             schema_manager_factory?: scalar|Param|null, // Default: "doctrine.dbal.default_schema_manager_factory"
 *             result_cache?: scalar|Param|null,
 *             replicas?: array<array{ // Default: []
 *                 url?: scalar|Param|null, // A URL with connection information; any parameter value parsed from this string will override explicitly set parameters
 *                 dbname?: scalar|Param|null,
 *                 host?: scalar|Param|null, // Defaults to "localhost" at runtime.
 *                 port?: scalar|Param|null, // Defaults to null at runtime.
 *                 user?: scalar|Param|null, // Defaults to "root" at runtime.
 *                 password?: scalar|Param|null, // Defaults to null at runtime.
 *                 dbname_suffix?: scalar|Param|null, // Adds the given suffix to the configured database name, this option has no effects for the SQLite platform
 *                 application_name?: scalar|Param|null,
 *                 charset?: scalar|Param|null,
 *                 path?: scalar|Param|null,
 *                 memory?: bool|Param,
 *                 unix_socket?: scalar|Param|null, // The unix socket to use for MySQL
 *                 persistent?: bool|Param, // True to use as persistent connection for the ibm_db2 driver
 *                 protocol?: scalar|Param|null, // The protocol to use for the ibm_db2 driver (default to TCPIP if omitted)
 *                 service?: bool|Param, // True to use SERVICE_NAME as connection parameter instead of SID for Oracle
 *                 servicename?: scalar|Param|null, // Overrules dbname parameter if given and used as SERVICE_NAME or SID connection parameter for Oracle depending on the service parameter.
 *                 sessionMode?: scalar|Param|null, // The session mode to use for the oci8 driver
 *                 server?: scalar|Param|null, // The name of a running database server to connect to for SQL Anywhere.
 *                 default_dbname?: scalar|Param|null, // Override the default database (postgres) to connect to for PostgreSQL connection.
 *                 sslmode?: scalar|Param|null, // Determines whether or with what priority a SSL TCP/IP connection will be negotiated with the server for PostgreSQL.
 *                 sslrootcert?: scalar|Param|null, // The name of a file containing SSL certificate authority (CA) certificate(s). If the file exists, the server's certificate will be verified to be signed by one of these authorities.
 *                 sslcert?: scalar|Param|null, // The path to the SSL client certificate file for PostgreSQL.
 *                 sslkey?: scalar|Param|null, // The path to the SSL client key file for PostgreSQL.
 *                 sslcrl?: scalar|Param|null, // The file name of the SSL certificate revocation list for PostgreSQL.
 *                 pooled?: bool|Param, // True to use a pooled server with the oci8/pdo_oracle driver
 *                 MultipleActiveResultSets?: bool|Param, // Configuring MultipleActiveResultSets for the pdo_sqlsrv driver
 *                 instancename?: scalar|Param|null, // Optional parameter, complete whether to add the INSTANCE_NAME parameter in the connection. It is generally used to connect to an Oracle RAC server to select the name of a particular instance.
 *                 connectstring?: scalar|Param|null, // Complete Easy Connect connection descriptor, see https://docs.oracle.com/database/121/NETAG/naming.htm.When using this option, you will still need to provide the user and password parameters, but the other parameters will no longer be used. Note that when using this parameter, the getHost and getPort methods from Doctrine\DBAL\Connection will no longer function as expected.
 *                 ...<string, mixed>
 *             }>,
 *             ...<string, mixed>
 *         }>,
 *     }|array{
 *         default_connection?: scalar|Param|null,
 *         types?: array<Param|string|array{ // Default: []
 *             class?: scalar|Param|null,
 *         }>,
 *         driver_schemes?: array<scalar|Param|null>,
 *         url?: scalar|Param|null, // A URL with connection information; any parameter value parsed from this string will override explicitly set parameters
 *         dbname?: scalar|Param|null,
 *         host?: scalar|Param|null, // Defaults to "localhost" at runtime.
 *         port?: scalar|Param|null, // Defaults to null at runtime.
 *         user?: scalar|Param|null, // Defaults to "root" at runtime.
 *         password?: scalar|Param|null, // Defaults to null at runtime.
 *         dbname_suffix?: scalar|Param|null, // Adds the given suffix to the configured database name, this option has no effects for the SQLite platform
 *         application_name?: scalar|Param|null,
 *         charset?: scalar|Param|null,
 *         path?: scalar|Param|null,
 *         memory?: bool|Param,
 *         unix_socket?: scalar|Param|null, // The unix socket to use for MySQL
 *         persistent?: bool|Param, // True to use as persistent connection for the ibm_db2 driver
 *         protocol?: scalar|Param|null, // The protocol to use for the ibm_db2 driver (default to TCPIP if omitted)
 *         service?: bool|Param, // True to use SERVICE_NAME as connection parameter instead of SID for Oracle
 *         servicename?: scalar|Param|null, // Overrules dbname parameter if given and used as SERVICE_NAME or SID connection parameter for Oracle depending on the service parameter.
 *         sessionMode?: scalar|Param|null, // The session mode to use for the oci8 driver
 *         server?: scalar|Param|null, // The name of a running database server to connect to for SQL Anywhere.
 *         default_dbname?: scalar|Param|null, // Override the default database (postgres) to connect to for PostgreSQL connection.
 *         sslmode?: scalar|Param|null, // Determines whether or with what priority a SSL TCP/IP connection will be negotiated with the server for PostgreSQL.
 *         sslrootcert?: scalar|Param|null, // The name of a file containing SSL certificate authority (CA) certificate(s). If the file exists, the server's certificate will be verified to be signed by one of these authorities.
 *         sslcert?: scalar|Param|null, // The path to the SSL client certificate file for PostgreSQL.
 *         sslkey?: scalar|Param|null, // The path to the SSL client key file for PostgreSQL.
 *         sslcrl?: scalar|Param|null, // The file name of the SSL certificate revocation list for PostgreSQL.
 *         pooled?: bool|Param, // True to use a pooled server with the oci8/pdo_oracle driver
 *         MultipleActiveResultSets?: bool|Param, // Configuring MultipleActiveResultSets for the pdo_sqlsrv driver
 *         instancename?: scalar|Param|null, // Optional parameter, complete whether to add the INSTANCE_NAME parameter in the connection. It is generally used to connect to an Oracle RAC server to select the name of a particular instance.
 *         connectstring?: scalar|Param|null, // Complete Easy Connect connection descriptor, see https://docs.oracle.com/database/121/NETAG/naming.htm.When using this option, you will still need to provide the user and password parameters, but the other parameters will no longer be used. Note that when using this parameter, the getHost and getPort methods from Doctrine\DBAL\Connection will no longer function as expected.
 *         driver?: scalar|Param|null, // Default: "pdo_mysql"
 *         auto_commit?: bool|Param,
 *         schema_filter?: scalar|Param|null,
 *         logging?: bool|Param, // Default: true
 *         profiling?: bool|Param, // Default: true
 *         profiling_collect_backtrace?: bool|Param, // Enables collecting backtraces when profiling is enabled // Default: false
 *         profiling_collect_schema_errors?: bool|Param, // Enables collecting schema errors when profiling is enabled // Default: true
 *         server_version?: scalar|Param|null,
 *         idle_connection_ttl?: int|Param, // Default: 600
 *         driver_class?: scalar|Param|null,
 *         wrapper_class?: scalar|Param|null,
 *         keep_replica?: bool|Param,
 *         options?: array<mixed>,
 *         mapping_types?: array<scalar|Param|null>,
 *         default_table_options?: array<scalar|Param|null>,
 *         schema_manager_factory?: scalar|Param|null, // Default: "doctrine.dbal.default_schema_manager_factory"
 *         result_cache?: scalar|Param|null,
 *         replicas?: array<array{ // Default: []
 *             url?: scalar|Param|null, // A URL with connection information; any parameter value parsed from this string will override explicitly set parameters
 *             dbname?: scalar|Param|null,
 *             host?: scalar|Param|null, // Defaults to "localhost" at runtime.
 *             port?: scalar|Param|null, // Defaults to null at runtime.
 *             user?: scalar|Param|null, // Defaults to "root" at runtime.
 *             password?: scalar|Param|null, // Defaults to null at runtime.
 *             dbname_suffix?: scalar|Param|null, // Adds the given suffix to the configured database name, this option has no effects for the SQLite platform
 *             application_name?: scalar|Param|null,
 *             charset?: scalar|Param|null,
 *             path?: scalar|Param|null,
 *             memory?: bool|Param,
 *             unix_socket?: scalar|Param|null, // The unix socket to use for MySQL
 *             persistent?: bool|Param, // True to use as persistent connection for the ibm_db2 driver
 *             protocol?: scalar|Param|null, // The protocol to use for the ibm_db2 driver (default to TCPIP if omitted)
 *             service?: bool|Param, // True to use SERVICE_NAME as connection parameter instead of SID for Oracle
 *             servicename?: scalar|Param|null, // Overrules dbname parameter if given and used as SERVICE_NAME or SID connection parameter for Oracle depending on the service parameter.
 *             sessionMode?: scalar|Param|null, // The session mode to use for the oci8 driver
 *             server?: scalar|Param|null, // The name of a running database server to connect to for SQL Anywhere.
 *             default_dbname?: scalar|Param|null, // Override the default database (postgres) to connect to for PostgreSQL connection.
 *             sslmode?: scalar|Param|null, // Determines whether or with what priority a SSL TCP/IP connection will be negotiated with the server for PostgreSQL.
 *             sslrootcert?: scalar|Param|null, // The name of a file containing SSL certificate authority (CA) certificate(s). If the file exists, the server's certificate will be verified to be signed by one of these authorities.
 *             sslcert?: scalar|Param|null, // The path to the SSL client certificate file for PostgreSQL.
 *             sslkey?: scalar|Param|null, // The path to the SSL client key file for PostgreSQL.
 *             sslcrl?: scalar|Param|null, // The file name of the SSL certificate revocation list for PostgreSQL.
 *             pooled?: bool|Param, // True to use a pooled server with the oci8/pdo_oracle driver
 *             MultipleActiveResultSets?: bool|Param, // Configuring MultipleActiveResultSets for the pdo_sqlsrv driver
 *             instancename?: scalar|Param|null, // Optional parameter, complete whether to add the INSTANCE_NAME parameter in the connection. It is generally used to connect to an Oracle RAC server to select the name of a particular instance.
 *             connectstring?: scalar|Param|null, // Complete Easy Connect connection descriptor, see https://docs.oracle.com/database/121/NETAG/naming.htm.When using this option, you will still need to provide the user and password parameters, but the other parameters will no longer be used. Note that when using this parameter, the getHost and getPort methods from Doctrine\DBAL\Connection will no longer function as expected.
 *             ...<string, mixed>
 *         }>,
 *     },
 *     orm?: array{
 *         default_entity_manager?: scalar|Param|null,
 *         enable_native_lazy_objects?: bool|Param, // Deprecated: The "enable_native_lazy_objects" option is deprecated and will be removed in DoctrineBundle 4.0, as native lazy objects are now always enabled. // Default: true
 *         controller_resolver?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: true
 *             auto_mapping?: bool|Param, // Deprecated: The "doctrine.orm.controller_resolver.auto_mapping.auto_mapping" option is deprecated and will be removed in DoctrineBundle 4.0, as it only accepts `false` since 3.0. // Set to true to enable using route placeholders as lookup criteria when the primary key doesn't match the argument name // Default: false
 *             evict_cache?: bool|Param, // Set to true to fetch the entity from the database instead of using the cache, if any // Default: false
 *         },
 *         entity_managers?: array<array{ // Default: []
 *             query_cache_driver?: Param|string|array{
 *                 type?: scalar|Param|null, // Default: null
 *                 id?: scalar|Param|null,
 *                 pool?: scalar|Param|null,
 *             },
 *             metadata_cache_driver?: Param|string|array{
 *                 type?: scalar|Param|null, // Default: null
 *                 id?: scalar|Param|null,
 *                 pool?: scalar|Param|null,
 *             },
 *             result_cache_driver?: Param|string|array{
 *                 type?: scalar|Param|null, // Default: null
 *                 id?: scalar|Param|null,
 *                 pool?: scalar|Param|null,
 *             },
 *             entity_listeners?: array{
 *                 entities?: array<array{ // Default: []
 *                     listeners?: array<array{ // Default: []
 *                         events?: list<array{ // Default: []
 *                             type?: scalar|Param|null,
 *                             method?: scalar|Param|null, // Default: null
 *                         }>,
 *                     }>,
 *                 }>,
 *                 ...<string, mixed>
 *             },
 *             connection?: scalar|Param|null,
 *             class_metadata_factory_name?: scalar|Param|null, // Default: "Doctrine\\ORM\\Mapping\\ClassMetadataFactory"
 *             default_repository_class?: scalar|Param|null, // Default: "Doctrine\\ORM\\EntityRepository"
 *             auto_mapping?: scalar|Param|null, // Default: false
 *             auto_discover_entities?: bool|Param|null, // Registers all entity classes discovered by the container scan, removing the need for explicit "mappings". When not set, enabled if neither "mappings" nor "auto_mapping" is configured and Symfony 8.2 and doctrine/orm 3.6 are available. // Default: null
 *             naming_strategy?: scalar|Param|null, // Default: "doctrine.orm.naming_strategy.default"
 *             quote_strategy?: scalar|Param|null, // Default: "doctrine.orm.quote_strategy.default"
 *             typed_field_mapper?: scalar|Param|null, // Default: "doctrine.orm.typed_field_mapper.default"
 *             entity_listener_resolver?: scalar|Param|null, // Default: null
 *             fetch_mode_subselect_batch_size?: scalar|Param|null,
 *             use_schema_editor_api?: bool|Param|null, // Set to "true" or "false" to explicitly opt in or out of the schema editor API for schema generation. Requires doctrine/dbal 4.5 or higher and doctrine/orm 3.8 or higher. // Default: null
 *             repository_factory?: scalar|Param|null, // Default: "doctrine.orm.container_repository_factory"
 *             schema_ignore_classes?: list<scalar|Param|null>,
 *             validate_xml_mapping?: bool|Param, // Set to "true" to opt-in to the new mapping driver mode that was added in Doctrine ORM 2.14 and will be mandatory in ORM 3.0. See https://github.com/doctrine/orm/pull/6728. // Default: false
 *             second_level_cache?: array{
 *                 region_cache_driver?: Param|string|array{
 *                     type?: scalar|Param|null, // Default: null
 *                     id?: scalar|Param|null,
 *                     pool?: scalar|Param|null,
 *                 },
 *                 region_lock_lifetime?: scalar|Param|null, // Default: 60
 *                 log_enabled?: bool|Param, // Default: true
 *                 region_lifetime?: scalar|Param|null, // Default: 3600
 *                 enabled?: bool|Param, // Default: true
 *                 factory?: scalar|Param|null,
 *                 regions?: array<array{ // Default: []
 *                     cache_driver?: Param|string|array{
 *                         type?: scalar|Param|null, // Default: null
 *                         id?: scalar|Param|null,
 *                         pool?: scalar|Param|null,
 *                     },
 *                     lock_path?: scalar|Param|null, // Default: "%kernel.cache_dir%/doctrine/orm/slc/filelock"
 *                     lock_lifetime?: scalar|Param|null, // Default: 60
 *                     type?: scalar|Param|null, // Default: "default"
 *                     lifetime?: scalar|Param|null, // Default: null
 *                     service?: scalar|Param|null,
 *                     name?: scalar|Param|null,
 *                 }>,
 *                 loggers?: array<array{ // Default: []
 *                     name?: scalar|Param|null,
 *                     service?: scalar|Param|null,
 *                 }>,
 *             },
 *             hydrators?: array<scalar|Param|null>,
 *             mappings?: array<Param|bool|string|array{ // Default: []
 *                 mapping?: scalar|Param|null, // Default: true
 *                 type?: scalar|Param|null,
 *                 dir?: scalar|Param|null,
 *                 alias?: scalar|Param|null, // Deprecated: The "doctrine.orm.entity_managers..mappings..alias.alias" option is deprecated and will be removed in DoctrineBundle 4.0, as Doctrine ORM no longer supports entity namespace aliases.
 *                 prefix?: scalar|Param|null,
 *                 is_bundle?: bool|Param,
 *             }>,
 *             dql?: array{
 *                 string_functions?: array<scalar|Param|null>,
 *                 numeric_functions?: array<scalar|Param|null>,
 *                 datetime_functions?: array<scalar|Param|null>,
 *             },
 *             filters?: array<Param|string|array{ // Default: []
 *                 class?: scalar|Param|null,
 *                 enabled?: bool|Param, // Default: false
 *                 parameters?: array<mixed>,
 *                 ...<string, mixed>
 *             }>,
 *             identity_generation_preferences?: array<scalar|Param|null>,
 *         }>,
 *         resolve_target_entities?: array<scalar|Param|null>,
 *     }|array{
 *         default_entity_manager?: scalar|Param|null,
 *         enable_native_lazy_objects?: bool|Param, // Deprecated: The "enable_native_lazy_objects" option is deprecated and will be removed in DoctrineBundle 4.0, as native lazy objects are now always enabled. // Default: true
 *         controller_resolver?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: true
 *             auto_mapping?: bool|Param, // Deprecated: The "doctrine.orm.controller_resolver.auto_mapping.auto_mapping" option is deprecated and will be removed in DoctrineBundle 4.0, as it only accepts `false` since 3.0. // Set to true to enable using route placeholders as lookup criteria when the primary key doesn't match the argument name // Default: false
 *             evict_cache?: bool|Param, // Set to true to fetch the entity from the database instead of using the cache, if any // Default: false
 *         },
 *         resolve_target_entities?: array<scalar|Param|null>,
 *         query_cache_driver?: Param|string|array{
 *             type?: scalar|Param|null, // Default: null
 *             id?: scalar|Param|null,
 *             pool?: scalar|Param|null,
 *         },
 *         metadata_cache_driver?: Param|string|array{
 *             type?: scalar|Param|null, // Default: null
 *             id?: scalar|Param|null,
 *             pool?: scalar|Param|null,
 *         },
 *         result_cache_driver?: Param|string|array{
 *             type?: scalar|Param|null, // Default: null
 *             id?: scalar|Param|null,
 *             pool?: scalar|Param|null,
 *         },
 *         entity_listeners?: array{
 *             entities?: array<array{ // Default: []
 *                 listeners?: array<array{ // Default: []
 *                     events?: list<array{ // Default: []
 *                         type?: scalar|Param|null,
 *                         method?: scalar|Param|null, // Default: null
 *                     }>,
 *                 }>,
 *             }>,
 *             ...<string, mixed>
 *         },
 *         connection?: scalar|Param|null,
 *         class_metadata_factory_name?: scalar|Param|null, // Default: "Doctrine\\ORM\\Mapping\\ClassMetadataFactory"
 *         default_repository_class?: scalar|Param|null, // Default: "Doctrine\\ORM\\EntityRepository"
 *         auto_mapping?: scalar|Param|null, // Default: false
 *         auto_discover_entities?: bool|Param|null, // Registers all entity classes discovered by the container scan, removing the need for explicit "mappings". When not set, enabled if neither "mappings" nor "auto_mapping" is configured and Symfony 8.2 and doctrine/orm 3.6 are available. // Default: null
 *         naming_strategy?: scalar|Param|null, // Default: "doctrine.orm.naming_strategy.default"
 *         quote_strategy?: scalar|Param|null, // Default: "doctrine.orm.quote_strategy.default"
 *         typed_field_mapper?: scalar|Param|null, // Default: "doctrine.orm.typed_field_mapper.default"
 *         entity_listener_resolver?: scalar|Param|null, // Default: null
 *         fetch_mode_subselect_batch_size?: scalar|Param|null,
 *         use_schema_editor_api?: bool|Param|null, // Set to "true" or "false" to explicitly opt in or out of the schema editor API for schema generation. Requires doctrine/dbal 4.5 or higher and doctrine/orm 3.8 or higher. // Default: null
 *         repository_factory?: scalar|Param|null, // Default: "doctrine.orm.container_repository_factory"
 *         schema_ignore_classes?: list<scalar|Param|null>,
 *         validate_xml_mapping?: bool|Param, // Set to "true" to opt-in to the new mapping driver mode that was added in Doctrine ORM 2.14 and will be mandatory in ORM 3.0. See https://github.com/doctrine/orm/pull/6728. // Default: false
 *         second_level_cache?: array{
 *             region_cache_driver?: Param|string|array{
 *                 type?: scalar|Param|null, // Default: null
 *                 id?: scalar|Param|null,
 *                 pool?: scalar|Param|null,
 *             },
 *             region_lock_lifetime?: scalar|Param|null, // Default: 60
 *             log_enabled?: bool|Param, // Default: true
 *             region_lifetime?: scalar|Param|null, // Default: 3600
 *             enabled?: bool|Param, // Default: true
 *             factory?: scalar|Param|null,
 *             regions?: array<array{ // Default: []
 *                 cache_driver?: Param|string|array{
 *                     type?: scalar|Param|null, // Default: null
 *                     id?: scalar|Param|null,
 *                     pool?: scalar|Param|null,
 *                 },
 *                 lock_path?: scalar|Param|null, // Default: "%kernel.cache_dir%/doctrine/orm/slc/filelock"
 *                 lock_lifetime?: scalar|Param|null, // Default: 60
 *                 type?: scalar|Param|null, // Default: "default"
 *                 lifetime?: scalar|Param|null, // Default: null
 *                 service?: scalar|Param|null,
 *                 name?: scalar|Param|null,
 *             }>,
 *             loggers?: array<array{ // Default: []
 *                 name?: scalar|Param|null,
 *                 service?: scalar|Param|null,
 *             }>,
 *         },
 *         hydrators?: array<scalar|Param|null>,
 *         mappings?: array<Param|bool|string|array{ // Default: []
 *             mapping?: scalar|Param|null, // Default: true
 *             type?: scalar|Param|null,
 *             dir?: scalar|Param|null,
 *             alias?: scalar|Param|null, // Deprecated: The "doctrine.orm.entity_managers..mappings..alias.alias" option is deprecated and will be removed in DoctrineBundle 4.0, as Doctrine ORM no longer supports entity namespace aliases.
 *             prefix?: scalar|Param|null,
 *             is_bundle?: bool|Param,
 *         }>,
 *         dql?: array{
 *             string_functions?: array<scalar|Param|null>,
 *             numeric_functions?: array<scalar|Param|null>,
 *             datetime_functions?: array<scalar|Param|null>,
 *         },
 *         filters?: array<Param|string|array{ // Default: []
 *             class?: scalar|Param|null,
 *             enabled?: bool|Param, // Default: false
 *             parameters?: array<mixed>,
 *             ...<string, mixed>
 *         }>,
 *         identity_generation_preferences?: array<scalar|Param|null>,
 *     },
 * }
 * @psalm-type DoctrineMigrationsConfig = array{
 *     enable_service_migrations?: bool|Param, // Whether to enable fetching migrations from the service container. // Default: false
 *     migrations_paths?: array<scalar|Param|null>,
 *     services?: array<scalar|Param|null>,
 *     factories?: array<scalar|Param|null>,
 *     storage?: array{ // Storage to use for migration status metadata.
 *         table_storage?: array{ // The default metadata storage, implemented as a table in the database.
 *             table_name?: scalar|Param|null, // Default: null
 *             version_column_name?: scalar|Param|null, // Default: null
 *             version_column_length?: scalar|Param|null, // Default: null
 *             executed_at_column_name?: scalar|Param|null, // Default: null
 *             execution_time_column_name?: scalar|Param|null, // Default: null
 *         },
 *     },
 *     migrations?: list<scalar|Param|null>,
 *     connection?: scalar|Param|null, // Connection name to use for the migrations database. // Default: null
 *     em?: scalar|Param|null, // Entity manager name to use for the migrations database (available when doctrine/orm is installed). // Default: null
 *     all_or_nothing?: scalar|Param|null, // Run all migrations in a transaction. // Default: false
 *     check_database_platform?: scalar|Param|null, // Adds an extra check in the generated migrations to allow execution only on the same platform as they were initially generated on. // Default: true
 *     custom_template?: scalar|Param|null, // Custom template path for generated migration classes. // Default: null
 *     organize_migrations?: scalar|Param|null, // Organize migrations mode. Possible values are: "BY_YEAR", "BY_YEAR_AND_MONTH", false // Default: false
 *     enable_profiler?: bool|Param, // Whether or not to enable the profiler collector to calculate and visualize migration status. This adds some queries overhead. // Default: false
 *     transactional?: bool|Param, // Whether or not to wrap migrations in a single transaction. // Default: true
 * }
 * @psalm-type BazingaJsTranslationConfig = array{
 *     locale_fallback?: scalar|Param|null, // Default: "en"
 *     default_domain?: scalar|Param|null, // Default: "messages"
 *     http_cache_time?: scalar|Param|null, // Default: "86400"
 *     active_locales?: list<scalar|Param|null>,
 *     active_domains?: list<scalar|Param|null>,
 * }
 * @psalm-type FosJsRoutingConfig = array{
 *     serializer?: scalar|Param|null,
 *     routes_to_expose?: list<scalar|Param|null>,
 *     router?: scalar|Param|null, // Default: "router"
 *     request_context_base_url?: scalar|Param|null, // Default: null
 *     cache_control?: array{
 *         public?: bool|Param, // Default: false
 *         expires?: scalar|Param|null, // Default: null
 *         maxage?: scalar|Param|null, // Default: null
 *         smaxage?: scalar|Param|null, // Default: null
 *         vary?: list<scalar|Param|null>,
 *     },
 * }
 * @psalm-type FosHttpCacheConfig = array{
 *     generate_url_type?: "auto"|1|0|3|2|Param, // Set what URLs to generate on CacheManager::invalidate/refresh and InvalidationListener. Auto tries to guess the right mode based on your proxy client.
 *     cacheable?: array{
 *         response?: array{
 *             additional_status?: list<scalar|Param|null>,
 *             expression?: scalar|Param|null, // Expression to decide whether response is cacheable. Replaces the default status codes. // Default: null
 *         },
 *     },
 *     cache_control?: array{
 *         defaults?: array{
 *             overwrite?: bool|Param, // Whether to overwrite existing cache headers // Default: false
 *         },
 *         ttl_header?: scalar|Param|null, // Specify the header name to use with the cache_control.reverse_proxy_ttl setting // Default: "X-Reverse-Proxy-TTL"
 *         rules?: list<array{ // Default: []
 *             match?: array{
 *                 path?: scalar|Param|null, // Request path. // Default: null
 *                 query_string?: scalar|Param|null, // Request query string. // Default: null
 *                 host?: scalar|Param|null, // Request host name. // Default: null
 *                 methods?: Param|string|array<scalar|Param|null>,
 *                 ips?: Param|string|array<scalar|Param|null>,
 *                 attributes?: array<scalar|Param|null>,
 *                 additional_response_status?: list<scalar|Param|null>,
 *                 match_response?: scalar|Param|null, // Expression to decide whether response should be matched. Replaces cacheable configuration. // Default: null
 *                 expression_language?: scalar|Param|null, // Service name of a custom ExpressionLanguage to use.
 *             },
 *             headers?: array{
 *                 overwrite?: "default"|true|false|Param, // Whether to overwrite cache headers for this rule, defaults to the cache_control.defaults.overwrite setting // Default: "default"
 *                 cache_control?: array{ // Add the specified cache control directives.
 *                     max_age?: scalar|Param|null,
 *                     s_maxage?: scalar|Param|null,
 *                     private?: bool|Param,
 *                     public?: bool|Param,
 *                     must_revalidate?: bool|Param,
 *                     proxy_revalidate?: bool|Param,
 *                     no_transform?: bool|Param,
 *                     no_cache?: bool|Param,
 *                     no_store?: bool|Param,
 *                     stale_if_error?: scalar|Param|null,
 *                     stale_while_revalidate?: scalar|Param|null,
 *                 },
 *                 etag?: "weak"|"strong"|false|Param, // Set a simple ETag which is just the md5 hash of the response body. You can specify which type of ETag you want by passing "strong" or "weak". // Default: false
 *                 last_modified?: scalar|Param|null, // Set a default last modified timestamp if none is set yet. Value must be parseable by DateTime
 *                 reverse_proxy_ttl?: scalar|Param|null, // Specify a custom time to live in seconds for your caching proxy. This value is sent in the custom header configured in cache_control.ttl_header. // Default: null
 *                 vary?: Param|string|list<scalar|Param|null>,
 *             },
 *         }>,
 *     },
 *     proxy_client?: array{
 *         default?: "varnish"|"nginx"|"symfony"|"cloudflare"|"cloudfront"|"fastly"|"noop"|Param, // If you configure more than one proxy client, you need to specify which client is the default.
 *         varnish?: array{
 *             tags_header?: scalar|Param|null, // HTTP header to use when sending tag invalidation requests to Varnish
 *             header_length?: scalar|Param|null, // Maximum header length when invalidating tags. If there are more tags to invalidate than fit into the header, the invalidation request is split into several requests.
 *             default_ban_headers?: array<scalar|Param|null>,
 *             tag_mode?: "ban"|"purgekeys"|Param, // If you can enable the xkey module in Varnish, use the purgekeys mode for more efficient tag handling // Default: "ban"
 *             http?: array{
 *                 servers?: array<scalar|Param|null>,
 *                 servers_from_jsonenv?: mixed, // Addresses of the hosts the caching proxy is running on (env var that contains a json array as a string). The values may be hostnames or ips, and with :port if not the default port 80.
 *                 base_url?: scalar|Param|null, // Default host name and optional path for path based invalidation. // Default: null
 *                 http_client?: scalar|Param|null, // Httplug async client service name to use for sending the requests. // Default: null
 *                 request_factory?: scalar|Param|null, // Service name of PSR-17 message factory. // Default: null
 *                 stream_factory?: scalar|Param|null, // Service name of PSR-17 stream factory. // Default: null
 *             },
 *         },
 *         nginx?: array{
 *             purge_location?: scalar|Param|null, // Path to trigger the purge on Nginx for different location purge. // Default: false
 *             http?: array{
 *                 servers?: array<scalar|Param|null>,
 *                 servers_from_jsonenv?: mixed, // Addresses of the hosts the caching proxy is running on (env var that contains a json array as a string). The values may be hostnames or ips, and with :port if not the default port 80.
 *                 base_url?: scalar|Param|null, // Default host name and optional path for path based invalidation. // Default: null
 *                 http_client?: scalar|Param|null, // Httplug async client service name to use for sending the requests. // Default: null
 *                 request_factory?: scalar|Param|null, // Service name of PSR-17 message factory. // Default: null
 *                 stream_factory?: scalar|Param|null, // Service name of PSR-17 stream factory. // Default: null
 *             },
 *         },
 *         symfony?: array{
 *             tags_header?: scalar|Param|null, // HTTP header to use when sending tag invalidation requests to Symfony HttpCache // Default: "X-Cache-Tags"
 *             tags_method?: scalar|Param|null, // HTTP method for sending tag invalidation requests to Symfony HttpCache // Default: "PURGETAGS"
 *             header_length?: scalar|Param|null, // Maximum header length when invalidating tags. If there are more tags to invalidate than fit into the header, the invalidation request is split into several requests.
 *             purge_method?: scalar|Param|null, // HTTP method to use when sending purge requests to Symfony HttpCache // Default: "PURGE"
 *             use_kernel_dispatcher?: bool|Param, // Dispatches invalidation requests to the kernel directly instead of executing real HTTP requests. Requires special kernel setup! Refer to the documentation for more information. // Default: false
 *             http?: array{
 *                 servers?: array<scalar|Param|null>,
 *                 servers_from_jsonenv?: mixed, // Addresses of the hosts the caching proxy is running on (env var that contains a json array as a string). The values may be hostnames or ips, and with :port if not the default port 80.
 *                 base_url?: scalar|Param|null, // Default host name and optional path for path based invalidation. // Default: null
 *                 http_client?: scalar|Param|null, // Httplug async client service name to use for sending the requests. // Default: null
 *                 request_factory?: scalar|Param|null, // Service name of PSR-17 message factory. // Default: null
 *                 stream_factory?: scalar|Param|null, // Service name of PSR-17 stream factory. // Default: null
 *             },
 *         },
 *         cloudflare?: array{
 *             authentication_token?: scalar|Param|null, // API authorization token, requires Zone.Cache Purge permissions
 *             zone_identifier?: scalar|Param|null, // Identifier for your Cloudflare zone you want to purge the cache for
 *             http?: array{
 *                 servers?: array<scalar|Param|null>,
 *                 http_client?: scalar|Param|null, // Httplug async client service name to use for sending the requests. // Default: null
 *             },
 *         },
 *         cloudfront?: array{ // Configure a client to interact with AWS cloudfront. You need to install jean-beru/fos-http-cache-cloudfront to work with cloudfront
 *             distribution_id?: scalar|Param|null, // Identifier for your CloudFront distribution you want to purge the cache for
 *             client?: scalar|Param|null, // AsyncAws\CloudFront\CloudFrontClient client to use // Default: null
 *             configuration?: mixed, // Client configuration from https://async-aws.com/configuration.html // Default: []
 *         },
 *         fastly?: array{ // Configure a client to interact with Fastly.
 *             service_identifier?: scalar|Param|null, // Identifier for your Fastly service account.
 *             authentication_token?: scalar|Param|null, // User token for authentication against Fastly APIs.
 *             soft_purge?: scalar|Param|null, // Boolean for doing soft purges or not on tag & URL purging. Soft purges expires the cache unlike hard purge (removal), and allow grace/stale handling within Fastly VCL. // Default: true
 *             http?: array{
 *                 servers?: array<scalar|Param|null>,
 *                 base_url?: scalar|Param|null, // Default host name and optional path for path based invalidation. // Default: "service"
 *                 http_client?: scalar|Param|null, // Httplug async client service name to use for sending the requests. // Default: null
 *             },
 *         },
 *         noop?: bool|Param,
 *     },
 *     cache_manager?: array{ // Configure the cache manager. Needs a proxy_client to be configured.
 *         enabled?: true|false|"auto"|Param, // Allows to disable the invalidation manager. Enabled by default if you configure a proxy client. // Default: "auto"
 *         custom_proxy_client?: scalar|Param|null, // Service name of a custom proxy client to use. With a custom client, generate_url_type defaults to ABSOLUTE_URL and tag support needs to be explicitly enabled. If no custom proxy client is specified, the first proxy client you configured is used.
 *         generate_url_type?: "auto"|1|0|3|2|Param, // Deprecated: Configure the url type on top level to also have it apply to the InvalidationListener in addition to the CacheManager // Set what URLs to generate on invalidate/refresh Route. Auto tries to guess the right mode based on your proxy client. // Default: "auto"
 *     },
 *     tags?: array{
 *         enabled?: true|false|"auto"|Param, // Allows to disable tag support. Enabled by default if you configured the cache manager and have a proxy client that supports tagging. // Default: "auto"
 *         strict?: bool|Param, // Default: false
 *         expression_language?: scalar|Param|null, // Service name of a custom ExpressionLanguage to use. // Default: null
 *         response_header?: scalar|Param|null, // HTTP header that contains cache tags. Defaults to xkey-softpurge for Varnish xkey or X-Cache-Tags otherwise // Default: null
 *         separator?: scalar|Param|null, // Character(s) to use to separate multiple tags. Defaults to " " for Varnish xkey or "," otherwise // Default: null
 *         max_header_value_length?: scalar|Param|null, // If configured the tag header value will be split into multiple response headers of the same name (see "response_header" configuration key) that all do not exceed the configured "max_header_value_length" (recommended is 4KB = 4096) - configure in bytes. // Default: null
 *         rules?: list<array{ // Default: []
 *             match?: array{
 *                 path?: scalar|Param|null, // Request path. // Default: null
 *                 query_string?: scalar|Param|null, // Request query string. // Default: null
 *                 host?: scalar|Param|null, // Request host name. // Default: null
 *                 methods?: Param|string|array<scalar|Param|null>,
 *                 ips?: Param|string|array<scalar|Param|null>,
 *                 attributes?: array<scalar|Param|null>,
 *             },
 *             tags?: list<scalar|Param|null>,
 *             tag_expressions?: list<scalar|Param|null>,
 *         }>,
 *     },
 *     invalidation?: array{
 *         enabled?: true|false|"auto"|Param, // Allows to disable the listener for invalidation. Enabled by default if the cache manager is configured. When disabled, the cache manager is no longer flushed automatically. // Default: "auto"
 *         expression_language?: scalar|Param|null, // Service name of a custom ExpressionLanguage to use. // Default: null
 *         rules?: list<array{ // Default: []
 *             match?: array{
 *                 path?: scalar|Param|null, // Request path. // Default: null
 *                 query_string?: scalar|Param|null, // Request query string. // Default: null
 *                 host?: scalar|Param|null, // Request host name. // Default: null
 *                 methods?: Param|string|array<scalar|Param|null>,
 *                 ips?: Param|string|array<scalar|Param|null>,
 *                 attributes?: array<scalar|Param|null>,
 *             },
 *             routes?: array<array{ // Default: []
 *                 ignore_extra_params?: bool|Param, // Default: true
 *             }>,
 *         }>,
 *     },
 *     user_context?: bool|array{ // Listener that returns the request for the user context hash as early as possible.
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         match?: array{
 *             matcher_service?: scalar|Param|null, // Service id of a request matcher that tells whether the request is a context hash request. // Default: "fos_http_cache.user_context.request_matcher"
 *             accept?: scalar|Param|null, // Specify the accept HTTP header used for context hash requests. // Default: "application/vnd.fos.user-context-hash"
 *             method?: scalar|Param|null, // Specify the HTTP method used for context hash requests. // Default: null
 *         },
 *         hash_cache_ttl?: scalar|Param|null, // Cache the response for the hash for the specified number of seconds. Setting this to 0 will not cache those responses at all. // Default: 0
 *         always_vary_on_context_hash?: bool|Param, // Whether to always add the user context hash header name in the response Vary header. // Default: true
 *         user_identifier_headers?: list<scalar|Param|null>,
 *         session_name_prefix?: scalar|Param|null, // Prefix for session cookies. Must match your PHP session configuration. Set to false to ignore the session in user context. // Default: false
 *         user_hash_header?: scalar|Param|null, // Name of the header that contains the hash information for the context. // Default: "X-User-Context-Hash"
 *         role_provider?: bool|Param, // Whether to enable a provider that automatically adds all roles of the current user to the context. // Default: false
 *         logout_handler?: bool|array{
 *             enabled?: true|false|"auto"|Param, // Whether to enable the user context logout handler. // Default: "auto"
 *         },
 *     },
 *     flash_message?: bool|array{ // Activate the flash message listener that puts flash messages into a cookie.
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         name?: scalar|Param|null, // Name of the cookie to set for flashes. // Default: "flashes"
 *         path?: scalar|Param|null, // Cookie path validity. // Default: "/"
 *         host?: scalar|Param|null, // Cookie host name validity. // Default: null
 *         secure?: scalar|Param|null, // Whether the cookie should only be transmitted over a secure HTTPS connection from the client. // Default: false
 *     },
 *     test?: array{
 *         cache_header?: scalar|Param|null, // HTTP cache hit/miss header // Default: "X-Cache"
 *         proxy_server?: array{ // Configure how caching proxy will be run in your tests
 *             default?: "varnish"|"nginx"|Param, // If you configure more than one proxy server, specify which client is the default.
 *             varnish?: array{
 *                 config_file?: scalar|Param|null,
 *                 binary?: scalar|Param|null, // Default: "varnishd"
 *                 port?: int|Param, // Default: 6181
 *                 ip?: scalar|Param|null, // Default: "127.0.0.1"
 *             },
 *             nginx?: array{
 *                 config_file?: scalar|Param|null,
 *                 binary?: scalar|Param|null, // Default: "nginx"
 *                 port?: int|Param, // Default: 8080
 *                 ip?: scalar|Param|null, // Default: "127.0.0.1"
 *             },
 *         },
 *     },
 *     debug?: bool|array{
 *         enabled?: bool|Param, // Whether to send a debug header with the response to trigger a caching proxy to send debug information. If not set, defaults to kernel.debug. // Default: true
 *         header?: scalar|Param|null, // The header to send if debug is true. // Default: "X-Cache-Debug"
 *     },
 * }
 * @psalm-type LiipImagineConfig = array{
 *     resolvers?: array<array{ // Default: []
 *         web_path?: array{
 *             web_root?: scalar|Param|null, // Default: "%kernel.project_dir%/public"
 *             cache_prefix?: scalar|Param|null, // Default: "media/cache"
 *         },
 *         aws_s3?: array{
 *             bucket?: scalar|Param|null,
 *             cache?: scalar|Param|null, // Default: false
 *             use_psr_cache?: bool|Param, // Default: false
 *             acl?: scalar|Param|null, // Default: "public-read"
 *             cache_prefix?: scalar|Param|null, // Default: ""
 *             client_id?: scalar|Param|null, // Default: null
 *             client_config?: list<mixed>,
 *             get_options?: array<scalar|Param|null>,
 *             put_options?: array<scalar|Param|null>,
 *             proxies?: array<scalar|Param|null>,
 *             ...<string, mixed>
 *         },
 *         flysystem?: array{
 *             filesystem_service?: scalar|Param|null,
 *             cache_prefix?: scalar|Param|null, // Default: ""
 *             root_url?: scalar|Param|null,
 *             visibility?: "public"|"private"|"noPredefinedVisibility"|Param, // Default: "public"
 *         },
 *         format_extension?: array{
 *             resolver?: scalar|Param|null, // Name of the configured resolver to decorate, for example "default".
 *         },
 *     }>,
 *     loaders?: array<array{ // Default: []
 *         stream?: array{
 *             wrapper?: scalar|Param|null,
 *             context?: scalar|Param|null, // Default: null
 *         },
 *         filesystem?: array{
 *             locator?: "filesystem"|"filesystem_insecure"|Param, // Using the "filesystem_insecure" locator is not recommended due to a less secure resolver mechanism, but is provided for those using heavily symlinked projects. // Default: "filesystem"
 *             data_root?: Param|string|list<scalar|Param|null>,
 *             allow_unresolvable_data_roots?: bool|Param, // Default: false
 *             bundle_resources?: array{
 *                 enabled?: bool|Param, // Default: false
 *                 access_control_type?: "blacklist"|"whitelist"|Param, // Sets the access control method applied to bundle names in "access_control_list" into a blacklist or whitelist. // Default: "blacklist"
 *                 access_control_list?: list<scalar|Param|null>,
 *             },
 *         },
 *         flysystem?: array{
 *             filesystem_service?: scalar|Param|null,
 *         },
 *         asset_mapper?: array<mixed>,
 *         chain?: array{
 *             loaders?: list<scalar|Param|null>,
 *         },
 *     }>,
 *     driver?: scalar|Param|null, // Default: "gd"
 *     cache?: scalar|Param|null, // Default: "default"
 *     cache_base_path?: scalar|Param|null, // Default: ""
 *     data_loader?: scalar|Param|null, // Default: "default"
 *     default_image?: scalar|Param|null, // Default: null
 *     default_filter_set_settings?: array{
 *         quality?: scalar|Param|null, // Default: 100
 *         jpeg_quality?: scalar|Param|null, // Default: null
 *         png_compression_level?: scalar|Param|null, // Default: null
 *         png_compression_filter?: scalar|Param|null, // Default: null
 *         format?: scalar|Param|null, // Default: null
 *         animated?: bool|Param, // Default: false
 *         cache?: scalar|Param|null, // Default: null
 *         data_loader?: scalar|Param|null, // Default: null
 *         default_image?: scalar|Param|null, // Default: null
 *         filters?: array<array<mixed>>,
 *         post_processors?: array<array<mixed>>,
 *     },
 *     controller?: array{
 *         filter_action?: scalar|Param|null, // Default: "Liip\\ImagineBundle\\Controller\\ImagineController::filterAction"
 *         filter_runtime_action?: scalar|Param|null, // Default: "Liip\\ImagineBundle\\Controller\\ImagineController::filterRuntimeAction"
 *         redirect_response_code?: int|Param, // Default: 302
 *         debug?: bool|Param|null, // Whether to report images that can not be generated as an error. Defaults to the kernel debug mode. When disabled, the default image is served instead, if one is configured. // Default: null
 *     },
 *     normalize_filter_set_names?: bool|Param|null, // Whether to replace "-" by "_" in filter set names, as Symfony does for configuration keys. Not setting this option to false is deprecated: the normalization will be removed in 3.0. // Default: null
 *     filter_sets?: array<array{ // Default: []
 *         quality?: scalar|Param|null,
 *         jpeg_quality?: scalar|Param|null,
 *         png_compression_level?: scalar|Param|null,
 *         png_compression_filter?: scalar|Param|null,
 *         format?: scalar|Param|null,
 *         animated?: bool|Param,
 *         cache?: scalar|Param|null,
 *         data_loader?: scalar|Param|null,
 *         default_image?: scalar|Param|null,
 *         filters?: array<array<mixed>>,
 *         post_processors?: array<array<mixed>>,
 *     }>,
 *     twig?: array{
 *         mode?: "none"|"lazy"|"legacy"|Param, // Twig mode: none/lazy/legacy (default) // Default: "legacy"
 *         assets_version?: scalar|Param|null, // Default: null
 *     },
 *     enqueue?: bool|Param, // Enables integration with enqueue if set true. Allows resolve image caches in background by sending messages to MQ. // Default: false
 *     messenger?: bool|array{ // Enables integration with symfony/messenger if set true. Warmup image caches in background by sending messages to MQ.
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *     },
 *     templating?: bool|Param, // Enables integration with symfony/templating component // Default: true
 *     webp?: array{
 *         generate?: bool|Param, // Default: false
 *         quality?: int|Param, // Default: 100
 *         cache?: scalar|Param|null, // Default: null
 *         data_loader?: scalar|Param|null, // Default: null
 *         post_processors?: array<array<mixed>>,
 *     },
 *     ...<string, mixed>
 * }
 * @psalm-type NelmioCorsConfig = array{
 *     defaults?: array{
 *         allow_credentials?: bool|Param, // Default: false
 *         allow_origin?: list<scalar|Param|null>,
 *         allow_headers?: list<scalar|Param|null>,
 *         allow_methods?: list<scalar|Param|null>,
 *         allow_private_network?: bool|Param, // Default: false
 *         expose_headers?: list<scalar|Param|null>,
 *         max_age?: scalar|Param|null, // Default: 0
 *         hosts?: list<scalar|Param|null>,
 *         origin_regex?: bool|Param, // Default: false
 *         forced_allow_origin_value?: scalar|Param|null, // Default: null
 *         skip_same_as_origin?: bool|Param, // Default: true
 *     },
 *     paths?: array<array{ // Default: []
 *         allow_credentials?: bool|Param,
 *         allow_origin?: list<scalar|Param|null>,
 *         allow_headers?: list<scalar|Param|null>,
 *         allow_methods?: list<scalar|Param|null>,
 *         allow_private_network?: bool|Param,
 *         expose_headers?: list<scalar|Param|null>,
 *         max_age?: scalar|Param|null, // Default: 0
 *         hosts?: list<scalar|Param|null>,
 *         origin_regex?: bool|Param,
 *         forced_allow_origin_value?: scalar|Param|null, // Default: null
 *         skip_same_as_origin?: bool|Param,
 *     }>,
 * }
 * @psalm-type OneupFlysystemConfig = array{
 *     adapters?: array<array{ // Default: []
 *         local?: array{
 *             lazy?: bool|Param, // Default: false
 *             location?: scalar|Param|null,
 *             permissions?: array{
 *                 file?: array{
 *                     public?: int|Param|null, // Default: null
 *                     private?: int|Param|null, // Default: null
 *                 },
 *                 dir?: array{
 *                     public?: int|Param|null, // Default: null
 *                     private?: int|Param|null, // Default: null
 *                 },
 *             },
 *             writeFlags?: scalar|Param|null, // Default: 2
 *             linkHandling?: scalar|Param|null, // Default: 2
 *             mimeTypeDetector?: scalar|Param|null, // Default: null
 *             lazyRootCreation?: scalar|Param|null, // Default: false
 *         },
 *         awss3v3?: array{
 *             client?: scalar|Param|null,
 *             bucket?: scalar|Param|null,
 *             prefix?: scalar|Param|null, // Default: ""
 *             visibilityConverter?: scalar|Param|null, // Default: null
 *             mimeTypeDetector?: scalar|Param|null, // Default: null
 *             options?: list<scalar|Param|null>,
 *             streamReads?: bool|Param, // Default: true
 *         },
 *         ftp?: array{
 *             options?: array{
 *                 host?: scalar|Param|null,
 *                 root?: scalar|Param|null,
 *                 username?: scalar|Param|null,
 *                 password?: scalar|Param|null,
 *                 port?: scalar|Param|null, // Default: 21
 *                 ssl?: bool|Param, // Default: false
 *                 timeout?: scalar|Param|null, // Default: 90
 *                 utf8?: bool|Param, // Default: false
 *                 passive?: bool|Param, // Default: true
 *                 transferMode?: scalar|Param|null, // Default: 2
 *                 systemType?: scalar|Param|null, // Default: null
 *                 ignorePassiveAddress?: bool|Param|null, // Default: null
 *                 timestampsOnUnixListingsEnabled?: bool|Param, // Default: false
 *                 recurseManually?: bool|Param, // Default: false
 *                 useRawListOptions?: bool|Param, // Default: false
 *             },
 *             connectionProvider?: scalar|Param|null, // Default: null
 *             connectivityChecker?: scalar|Param|null, // Default: null
 *             visibilityConverter?: scalar|Param|null, // Default: null
 *             mimeTypeDetector?: scalar|Param|null, // Default: null
 *         },
 *         sftp?: array{
 *             options?: array{
 *                 host?: scalar|Param|null,
 *                 username?: scalar|Param|null,
 *                 password?: scalar|Param|null, // Default: null
 *                 privateKey?: scalar|Param|null, // Default: null
 *                 passphrase?: scalar|Param|null, // Default: null
 *                 port?: scalar|Param|null, // Default: 22
 *                 useAgent?: bool|Param, // Default: false
 *                 timeout?: scalar|Param|null, // Default: 10
 *                 maxTries?: scalar|Param|null, // Default: 4
 *                 hostFingerprint?: scalar|Param|null, // Default: null
 *                 connectivityChecker?: scalar|Param|null, // Default: null
 *                 root?: scalar|Param|null,
 *             },
 *             permissions?: array{
 *                 file?: array{
 *                     public?: int|Param|null, // Default: null
 *                     private?: int|Param|null, // Default: null
 *                 },
 *                 dir?: array{
 *                     public?: int|Param|null, // Default: null
 *                     private?: int|Param|null, // Default: null
 *                 },
 *             },
 *             mimeTypeDetector?: scalar|Param|null, // Default: null
 *         },
 *         memory?: array{
 *             defaultVisibility?: scalar|Param|null, // Default: "public"
 *         },
 *         custom?: array{
 *             service?: mixed,
 *         },
 *         async_aws_s3?: array{
 *             client?: scalar|Param|null,
 *             bucket?: scalar|Param|null,
 *             prefix?: scalar|Param|null, // Default: ""
 *             visibilityConverter?: scalar|Param|null, // Default: null
 *         },
 *         googlecloudstorage?: array{
 *             client?: scalar|Param|null,
 *             bucket?: scalar|Param|null,
 *             prefix?: scalar|Param|null, // Default: ""
 *             visibilityHandler?: scalar|Param|null, // Default: null
 *             defaultVisibility?: scalar|Param|null, // Default: "private"
 *             mimeTypeDetector?: scalar|Param|null, // Default: null
 *         },
 *         gitlab?: array{
 *             client?: scalar|Param|null,
 *             prefix?: scalar|Param|null, // Default: ""
 *         },
 *         azureblob?: array{
 *             client?: scalar|Param|null,
 *             container?: scalar|Param|null,
 *             prefix?: scalar|Param|null, // Default: null
 *         },
 *     }>,
 *     filesystems?: array<array{ // Default: []
 *         adapter?: scalar|Param|null,
 *         alias?: scalar|Param|null, // Default: null
 *         mount?: scalar|Param|null, // Default: null
 *         visibility?: scalar|Param|null,
 *         directory_visibility?: scalar|Param|null,
 *     }>,
 * }
 * @psalm-type KnpMenuConfig = array{
 *     providers?: array{
 *         builder_alias?: bool|Param, // Default: true
 *     },
 *     twig?: array{
 *         template?: scalar|Param|null, // Default: "@KnpMenu/menu.html.twig"
 *     },
 *     route_voter?: bool|Param, // Default: true
 *     default_renderer?: scalar|Param|null, // Default: "twig"
 * }
 * @psalm-type IbexaConfig = array{
 *     repositories?: array<array{ // Default: []
 *         storage?: array{
 *             engine?: scalar|Param|null, // The storage engine to use // Default: "%ibexa.api.storage_engine.default%"
 *             connection?: scalar|Param|null, // The connection name, if applicable (e.g. Doctrine connection name). If not set, the default connection will be used. // Default: null
 *             config?: array<mixed>,
 *         },
 *         search?: array{
 *             engine?: scalar|Param|null, // The search engine to use // Default: "%ibexa.api.search_engine.default%"
 *             connection?: scalar|Param|null, // The connection name, if applicable (e.g. Doctrine connection name). If not set, the default connection will be used. // Default: null
 *             config?: array<mixed>,
 *         },
 *         fields_groups?: array{ // Definitions of fields groups.
 *             list?: list<scalar|Param|null>,
 *             default?: scalar|Param|null, // Default: "%ibexa.site_access.config.default.content.field_groups.default%"
 *         },
 *         options?: array{ // Options for repository.
 *             default_version_archive_limit?: scalar|Param|null, // Default version archive limit (0-50), only enforced on publish, not on un-publish. // Default: 5
 *             remove_archived_versions_on_publish?: bool|Param, // Enables automatic removal of archived versions when publishing, at the cost of performance. "ezplatform:content:cleanup-versions" command should be used to perform this task instead if this option is set to false. // Default: true
 *             grace_period_in_seconds?: int|Param, // Provide a value in seconds, when archived content is still accessible for users with access to current version. Prevents 500 error when accessed content is updated during request. Defaults to php max execution time.
 *         },
 *         ...<string, mixed>
 *     }>,
 *     siteaccess?: array{ // SiteAccess configuration
 *         list?: list<scalar|Param|null>,
 *         groups?: array<list<scalar|Param|null>>,
 *         default_siteaccess?: scalar|Param|null, // Name of the default siteaccess
 *         match?: array<array<mixed>>,
 *         ...<string, mixed>
 *     },
 *     locale_conversion?: array<scalar|Param|null>,
 *     http_cache?: array{
 *         purge_type?: scalar|Param|null, // Http cache purge type. Cache purge for content/locations is triggered when needed (e.g. on publish) and will result in one or several Http PURGE requests. Can be "local", "http" or a valid symfony service id: - If "local" is used, an Http PURGE request will be emulated when needed (e.g. when using Symfony internal reverse proxy). - If "http" is used, a full HTTP PURGE/BAN is done to a real reverse proxy (Varnish, ..) depending on your config - If custom symfony service id is used, then check documentation on that service for how it behaves and how you need to configure your system for it. Response tagging, purging and custom purge types are provided by the ibexa/http-cache package, see its documentation. // Default: "local"
 *     },
 *     router?: array{ // Router related settings
 *         default_router?: array{
 *             non_siteaccess_aware_routes?: list<scalar|Param|null>,
 *         },
 *     },
 *     url_alias?: array{
 *         slug_converter?: array{
 *             transformation?: scalar|Param|null,
 *             separator?: scalar|Param|null,
 *             transformation_groups?: list<array{ // Default: []
 *                 commands?: list<scalar|Param|null>,
 *                 cleanup_method?: scalar|Param|null,
 *             }>,
 *         },
 *     },
 *     image_placeholder?: array<array{ // Default: []
 *         provider?: scalar|Param|null,
 *         options?: mixed, // Default: []
 *         verify_binary_data_availability?: bool|Param, // Enable additional binary data availability check for source image. Will cause additional IO operation. // Default: false
 *     }>,
 *     url_wildcards?: array{
 *         enabled?: bool|Param, // Enable UrlWildcards support // Default: false
 *     },
 *     orm?: array{
 *         entity_mappings?: array<array{ // Default: []
 *             is_bundle?: bool|Param, // Default: true
 *             mapping?: bool|Param, // Default: true
 *             type?: "attribute"|"xml"|Param,
 *             dir?: scalar|Param|null,
 *             prefix?: scalar|Param|null,
 *         }>,
 *     },
 *     ui?: array{
 *         translations?: array{
 *             enabled?: bool|Param, // When enabled UI will be translated based on translations from i18n package // Default: false
 *         },
 *     },
 *     installer?: array{
 *         doctrine_migrations?: bool|array{ // Deprecated: The "ibexa.installer.doctrine_migrations.doctrine_migrations" option is deprecated and has no effect, as "ibexa:install" always runs the Doctrine Migrations. Remove it from your configuration.
 *             enabled?: bool|Param, // Default: true
 *         },
 *     },
 *     shared_database?: array{
 *         used_by_exponential?: bool|Param, // Whether an Exponential outside the project uses the database as well. Commands and migrations that would change or remove its tables then stop. Nothing else changes. // Default: false
 *     },
 *     system?: array<array{ // Default: []
 *         fieldtypes?: array{
 *             ibexa_image_asset?: array{
 *                 content_type_identifier?: scalar|Param|null,
 *                 content_field_identifier?: scalar|Param|null,
 *                 name_field_identifier?: scalar|Param|null,
 *                 parent_location_id?: scalar|Param|null,
 *             },
 *             ibexa_richtext?: array{
 *                 embed?: array{ // RichText embed tags configuration. Custom embed types can be added by other bundles.
 *                     content?: array{ // Configuration for RichText block-level Content embed tags.
 *                         template?: scalar|Param|null, // Template used for rendering RichText block-level Content embed tags.
 *                         config?: mixed, // Embed configuration, arbitrary configuration is allowed here.
 *                     },
 *                     content_denied?: array{ // Configuration for RichText block-level Content embed tags when embed is not permitted.
 *                         template?: scalar|Param|null, // Template used for rendering RichText block-level Content embed tags when embed is not permitted.
 *                         config?: mixed, // Embed configuration, arbitrary configuration is allowed here.
 *                     },
 *                     content_inline?: array{ // Configuration for RichText inline-level Content embed tags.
 *                         template?: scalar|Param|null, // Template used for rendering RichText inline-level Content embed tags.
 *                         config?: mixed, // Embed configuration, arbitrary configuration is allowed here.
 *                     },
 *                     content_inline_denied?: array{ // Configuration for RichText inline-level Content embed tags when embed is not permitted.
 *                         template?: scalar|Param|null, // Template used for rendering RichText inline-level Content embed tags when embed is not permitted.
 *                         config?: mixed, // Embed configuration, arbitrary configuration is allowed here.
 *                     },
 *                     location?: array{ // Configuration for RichText block-level Location embed tags.
 *                         template?: scalar|Param|null, // Template used for rendering RichText block-level Location embed tags.
 *                         config?: mixed, // Embed configuration, arbitrary configuration is allowed here.
 *                     },
 *                     location_denied?: array{ // Configuration for RichText block-level Location embed tags when embed is not permitted.
 *                         template?: scalar|Param|null, // Template used for rendering RichText block-level Location embed tags when embed is not permitted.
 *                         config?: mixed, // Embed configuration, arbitrary configuration is allowed here.
 *                     },
 *                     location_inline?: array{ // Configuration for RichText inline-level Location embed tags.
 *                         template?: scalar|Param|null, // Template used for rendering RichText inline-level Location embed tags.
 *                         config?: mixed, // Embed configuration, arbitrary configuration is allowed here.
 *                     },
 *                     location_inline_denied?: array{ // Configuration for RichText inline-level Location embed tags when embed is not permitted.
 *                         template?: scalar|Param|null, // Template used for rendering RichText inline-level Location embed tags when embed is not permitted.
 *                         config?: mixed, // Embed configuration, arbitrary configuration is allowed here.
 *                     },
 *                     ...<string, mixed>
 *                 },
 *                 custom_tags?: list<scalar|Param|null>,
 *                 custom_styles?: list<scalar|Param|null>,
 *                 toolbar?: array<array{ // Default: []
 *                     visible?: bool|Param, // Is group visible on toolbar? // Default: true
 *                     priority?: int|Param, // Defines order in which group appear (255 .. -255). // Default: 0
 *                     buttons?: array<array{ // Default: []
 *                         visible?: bool|Param, // Is button visible on toolbar? // Default: true
 *                         priority?: int|Param, // Defines order in which buttons appear (255 .. -255). // Default: 0
 *                     }>,
 *                 }>,
 *                 classes?: array<array{ // Default: []
 *                     choices?: list<scalar|Param|null>,
 *                     required?: bool|Param, // Default: false
 *                     default_value?: scalar|Param|null,
 *                     multiple?: bool|Param, // Default: true
 *                 }>,
 *                 attributes?: array<list<array{ // Default: []
 *                     type?: "choice"|"boolean"|"string"|"number"|Param,
 *                     choices?: list<scalar|Param|null>,
 *                     multiple?: bool|Param, // Default: false
 *                     required?: bool|Param, // Default: false
 *                     default_value?: scalar|Param|null,
 *                 }>>,
 *             },
 *             ezxml?: array{
 *                 custom_tags?: list<array{ // Default: []
 *                     path?: scalar|Param|null, // Path of the XSL stylesheet to load.
 *                     priority?: int|Param, // Priority in the loading order. A high value will have higher precedence in overriding XSL templates. // Default: 0
 *                 }>,
 *             },
 *         },
 *         content_view?: array<array<array{ // Default: []
 *             template?: scalar|Param|null, // Your template path, as MyBundle:subdir:my_template.html.twig
 *             controller?: scalar|Param|null, // Use custom controller instead of the default one to display a content matching your rules. You can use the controller reference notation supported by Symfony.
 *             match?: array<mixed>,
 *             params?: array<mixed>,
 *         }>>,
 *         repository?: scalar|Param|null, // The repository to use. Choose among ibexa.repositories.
 *         cache_service_name?: scalar|Param|null, // The cache pool service name to use for a siteaccess / siteaccess-group, *must* be present.
 *         var_dir?: scalar|Param|null, // The directory relative to web/ where files are stored. Default value is "var"
 *         api_keys?: list<scalar|Param|null>,
 *         storage_dir?: scalar|Param|null, // Directory where to place new files for storage, it's relative to var directory. Default value is 'storage'
 *         binary_dir?: scalar|Param|null, // Directory where binary files (from ibexa_binaryfile field type) are stored. Default value is "original"
 *         session?: array{ // Session options. Will override options defined in Symfony framework.session.*
 *             name?: scalar|Param|null, // The session name. If you want a session name per siteaccess, use "{siteaccess_hash}" token. Will override default session name from framework.session.name
 *             cookie_lifetime?: scalar|Param|null,
 *             cookie_path?: scalar|Param|null,
 *             cookie_domain?: scalar|Param|null,
 *             cookie_secure?: bool|Param,
 *             cookie_httponly?: bool|Param,
 *         },
 *         page_layout?: scalar|Param|null, // The default layout to use
 *         index_page?: scalar|Param|null, // The page that the index page will show. Default value is null.
 *         default_page?: scalar|Param|null, // The default page to show, e.g. after user login this will be used for default redirection. If provided, will override "default_target_path" from security.yml.
 *         http_cache?: array{ // Settings related to Http cache
 *             purge_servers?: list<scalar|Param|null>,
 *             varnish_invalidate_token?: scalar|Param|null, // Optional: Varnish Invalidation token for purge // Default: null
 *         },
 *         anonymous_user_id?: scalar|Param|null, // The ID of the user used for everyone who is not logged in.
 *         users_group_root_subtree_path?: scalar|Param|null, // The subtree path of root users group.
 *         user?: array{
 *             layout?: scalar|Param|null, // Layout template to use for user related actions. This is most likely the base pagelayout template of your site.
 *             login_template?: scalar|Param|null, // Template to use for login form. Defaults to @IbexaCore/Security/login.html.twig
 *         },
 *         content?: array{ // Content related configuration
 *             view_cache?: bool|Param,
 *             ttl_cache?: bool|Param,
 *             default_ttl?: scalar|Param|null, // Default value for TTL cache, in seconds
 *             tree_root?: array{
 *                 location_id?: int|Param, // Root locationId for routing and link generation. Useful for multisite apps with one repository.
 *                 excluded_uri_prefixes?: list<scalar|Param|null>,
 *             },
 *         },
 *         field_templates?: list<array{ // Default: []
 *             template?: scalar|Param|null, // Template file where to find block definition to display fields
 *             priority?: scalar|Param|null, // Default: 0
 *         }>,
 *         field_edit_templates?: list<array{ // Default: []
 *             template?: scalar|Param|null, // Template file where to find block definition to display fields
 *             priority?: scalar|Param|null, // Default: 0
 *         }>,
 *         fielddefinition_settings_templates?: list<array{ // Default: []
 *             template?: scalar|Param|null, // Template file where to find block definition to display field definition settings
 *             priority?: scalar|Param|null, // Default: 0
 *         }>,
 *         fielddefinition_edit_templates?: list<array{ // Default: []
 *             template?: scalar|Param|null, // Template file where to find block definition to display field definition settings
 *             priority?: scalar|Param|null, // Default: 0
 *         }>,
 *         image_variations?: array<array{ // Default: []
 *             reference?: scalar|Param|null, // Tells the system which original variation to use as reference image. Defaults to original
 *             filters?: array<array<mixed>>,
 *             post_processors?: array<array<mixed>>,
 *         }>,
 *         variation_handler_identifier?: scalar|Param|null, // Variation handler to be used. Defaults to built-in alias variations.
 *         image_host?: scalar|Param|null, // Images host. All system images URLs are prefixed with given host if configured.
 *         languages?: list<scalar|Param|null>,
 *         translation_siteaccesses?: list<scalar|Param|null>,
 *         io?: array{ // Binary storage options
 *             metadata_handler?: scalar|Param|null, // Handler uses to manipulate IO files metadata
 *             binarydata_handler?: scalar|Param|null, // Handler uses to manipulate IO files binarydata
 *             url_prefix?: scalar|Param|null, // Prefix added to binary files uris. A host can also be added
 *             permissions?: array{ // Permissions applied by the Local flysystem adapter when creating content files and directories in storage.
 *                 files?: scalar|Param|null, // Default: 420
 *                 directories?: scalar|Param|null, // Default: 493
 *             },
 *         },
 *         url_checker?: array{
 *             handlers?: array<mixed>,
 *         },
 *         twig_variables?: array<mixed>,
 *         user_content_type_identifier?: list<scalar|Param|null>,
 *         user_group_content_type_identifier?: list<scalar|Param|null>,
 *         embedding_models?: list<array{ // Default: []
 *             name?: scalar|Param|null,
 *             dimensions?: int|Param,
 *             field_suffix?: scalar|Param|null,
 *             embedding_provider?: scalar|Param|null,
 *         }>,
 *         default_embedding_model?: scalar|Param|null, // Default embedding model identifier
 *         user_edit?: array{ // Content edit configuration
 *             templates?: array{ // Content edit templates.
 *                 update?: scalar|Param|null, // Template to use for user edit form rendering.
 *                 create?: scalar|Param|null, // Template to use for user create form rendering.
 *             },
 *         },
 *         content_edit_view?: array<array<array{ // Default: []
 *             template?: scalar|Param|null, // Your template path, as MyBundle:subdir:my_template.html.twig
 *             controller?: scalar|Param|null, // Use custom controller instead of the default one to display a content matching your rules. You can use the controller reference notation supported by Symfony.
 *             match?: array<mixed>,
 *             params?: array<mixed>,
 *         }>>,
 *         content_create_view?: array<array<array{ // Default: []
 *             template?: scalar|Param|null, // Your template path, as MyBundle:subdir:my_template.html.twig
 *             controller?: scalar|Param|null, // Use custom controller instead of the default one to display a content matching your rules. You can use the controller reference notation supported by Symfony.
 *             match?: array<mixed>,
 *             params?: array<mixed>,
 *         }>>,
 *         design?: scalar|Param|null, // Name of the design to use. Must be declared in "ibexa.design.list"
 *         location_ids?: array{ // System locations id configuration
 *             content_structure?: scalar|Param|null,
 *             media?: scalar|Param|null,
 *             users?: scalar|Param|null,
 *         },
 *         subitems_module?: array{ // Subitems module configuration
 *             limit?: int|Param,
 *         },
 *         universal_discovery_widget_module?: array{ // UDW module configuration
 *             configuration?: array<mixed>,
 *         },
 *         content_tree_module?: array{ // Content Tree module configuration
 *             load_more_limit?: int|Param, // Number of children to load in expand and load more operations // Default: 30
 *             children_load_max_limit?: int|Param, // Total limit of loaded children in single node // Default: 200
 *             tree_max_depth?: int|Param, // Max depth of expanded tree // Default: 10
 *             tree_root_location_id?: int|Param|null, // Location that will be used as a tree root. User won't be able to see ancestors of this location. When set to 'null' SiteAccess 'content.tree_root.location_id' setting will be used. // Default: null
 *             contextual_tree_root_location_ids?: list<int|Param>,
 *             allowed_content_types?: Param|string|list<scalar|Param|null>,
 *             ignored_content_types?: list<scalar|Param|null>,
 *         },
 *         pagination?: array{ // System pagination configuration
 *             trash_limit?: scalar|Param|null,
 *             section_limit?: scalar|Param|null,
 *             language_limit?: scalar|Param|null,
 *             role_limit?: scalar|Param|null,
 *             role_assignment_limit?: scalar|Param|null,
 *             policy_limit?: scalar|Param|null,
 *             content_type_group_limit?: scalar|Param|null,
 *             content_type_limit?: scalar|Param|null,
 *             version_draft_limit?: scalar|Param|null,
 *             reverse_relation_limit?: scalar|Param|null,
 *             content_system_url_limit?: scalar|Param|null,
 *             content_custom_url_limit?: scalar|Param|null,
 *             content_role_limit?: scalar|Param|null,
 *             content_policy_limit?: scalar|Param|null,
 *             notification_limit?: scalar|Param|null,
 *             content_draft_limit?: scalar|Param|null,
 *             location_limit?: scalar|Param|null,
 *         },
 *         security?: array{ // System security configuration.
 *             token_interval_spec?: scalar|Param|null, // Token ttl as DateInterval. See http://php.net/manual/dateinterval.construct.php
 *         },
 *         subtree_operations?: array{ // Subtree related operations configuration.
 *             copy_subtree?: array{
 *                 limit?: int|Param, // Number of items that can be copied at once, -1 for no limit, 0 to disable copying.
 *             },
 *             query_subtree?: array{
 *                 limit?: int|Param, // Limit the total count of items queried for when calculating the number of direct children a node has. -1 for no limit.
 *             },
 *         },
 *         notifications?: array<array{ // Default: []
 *             timeout?: scalar|Param|null, // Time in milliseconds notifications should disappear after.
 *         }>,
 *         notification_count?: array{
 *             interval?: scalar|Param|null, // Time in milliseconds between notification count refreshment.
 *         },
 *         content_translate_view?: array<array<array{ // Default: []
 *             template?: scalar|Param|null, // Your template path, as MyBundle:subdir:my_template.html.twig
 *             controller?: scalar|Param|null, // Use custom controller instead of the default one to display a content matching your rules. You can use the controller reference notation supported by Symfony.
 *             match?: array<mixed>,
 *             params?: array<mixed>,
 *         }>>,
 *         admin_ui_forms?: array{ // Admin UI forms configuration settings
 *             content_edit?: array{ // Content Edit form configuration
 *                 form_templates?: list<array{ // Default: []
 *                     template?: scalar|Param|null,
 *                     priority?: int|Param,
 *                 }>,
 *                 fieldtypes?: array<array{ // Default: []
 *                     identifier?: scalar|Param|null,
 *                     meta?: bool|Param, // Make this fieldtype a part of Meta group // Default: false
 *                 }>,
 *                 meta_field_groups_list?: list<scalar|Param|null>,
 *             },
 *             content_type_edit?: array{ // Content type Edit form configuration
 *                 default_meta_field_type_group?: scalar|Param|null, // Group name used to add meta field types
 *                 field_types?: array<array{ // Default: []
 *                     identifier?: scalar|Param|null,
 *                     meta?: bool|Param, // Make this field_type a part of Meta group // Default: false
 *                     position?: int|Param,
 *                     ...<string, mixed>
 *                 }>,
 *             },
 *         },
 *         content_type?: array<array{ // Default: []
 *             thumbnail?: scalar|Param|null, // Default: null
 *         }>,
 *         content_type_group?: array<array{ // Default: []
 *             thumbnail?: scalar|Param|null, // Default: null
 *         }>,
 *         content_type_field_type_groups?: array{
 *             configurations?: array<list<scalar|Param|null>>,
 *         },
 *         subtree_paths?: array{ // Subtree paths configuration used as value of Subtree Query Criterion to load content on dashboard.
 *             content?: scalar|Param|null, // Subtree path of Content to load proper Content on the Dashboard tabs // Default: "/1/2/"
 *             media?: scalar|Param|null, // Subtree path of Media to load proper Content on the Dashboard tabs // Default: "/1/43/"
 *         },
 *         limitation_value_templates?: list<array{ // Default: []
 *             template?: scalar|Param|null, // Template file where to find block definition to display limitation values
 *             priority?: scalar|Param|null, // Default: 0
 *         }>,
 *         assets?: array{
 *             icon_sets?: array<scalar|Param|null>,
 *             default_icon_set?: scalar|Param|null, // Default: "default"
 *             icon_aliases?: array<scalar|Param|null>,
 *         },
 *         admin_ui?: array{
 *             default_focus_mode?: "on"|"off"|Param, // Default focus mode value
 *         },
 *         user_profile?: array{
 *             enabled?: bool|Param, // Default: false
 *             content_types?: list<scalar|Param|null>,
 *             field_groups?: list<scalar|Param|null>,
 *         },
 *         headless?: array{ // Headless mode configuration.
 *             enabled?: bool|Param, // Enables the headless mode for the siteaccess.
 *             page_builder?: array{
 *                 preview_url?: scalar|Param|null, // Front-end application URL loaded into the Page Builder preview iframe.
 *             },
 *             content?: array{
 *                 preview_url?: scalar|Param|null, // Front-end application URL used for content preview.
 *             },
 *             configuration_url?: scalar|Param|null, // URL of the front-end application configuration page.
 *             documentation_url?: scalar|Param|null, // URL of the documentation on connecting a front-end application.
 *         },
 *         mail?: array{ // Transactional email settings
 *             support_email?: scalar|Param|null, // Address linked from the "Contact support" line in the email footer. Set to null to hide the line.
 *         },
 *         user_change_password?: array{ // User change password configuration
 *             templates?: array{ // User change password templates.
 *                 form?: scalar|Param|null, // Template to use for change password form rendering.
 *                 success?: scalar|Param|null, // Template to use for change password success view.
 *             },
 *         },
 *         pagination_user?: array{ // user related pagination configuration
 *             user_settings_limit?: scalar|Param|null,
 *         },
 *         user_registration?: array{ // User registration configuration
 *             user_type_identifier?: scalar|Param|null, // Content type identifier used for registration. // Default: "user"
 *             group_remote_id?: scalar|Param|null, // Content remote id of the user group where users who register are created. // Default: "5f7f0bdb3381d6a461d8c29ff53d908f"
 *             templates?: array{ // User registration templates.
 *                 form?: scalar|Param|null, // Template to use for registration form rendering.
 *                 confirmation?: scalar|Param|null, // Template to use for registration confirmation rendering.
 *             },
 *             form?: array{ // User registration form configuration.
 *                 allowed_field_definitions_identifiers?: list<scalar|Param|null>,
 *             },
 *         },
 *         user_preferences?: array{ // User Preferences configuration.
 *             additional_translations?: list<scalar|Param|null>,
 *             full_datetime_format?: array{
 *                 date_format?: scalar|Param|null, // The date format
 *                 time_format?: scalar|Param|null, // The time format
 *             },
 *             short_datetime_format?: array{
 *                 date_format?: scalar|Param|null, // The date format
 *                 time_format?: scalar|Param|null, // The time format
 *             },
 *             allowed_short_date_formats?: list<scalar|Param|null>,
 *             allowed_short_time_formats?: list<scalar|Param|null>,
 *             allowed_full_date_formats?: list<scalar|Param|null>,
 *             allowed_full_time_formats?: list<scalar|Param|null>,
 *         },
 *         user_settings_update_view?: array<array<array{ // Default: []
 *             template?: scalar|Param|null, // Your template path, as MyBundle:subdir:my_template.html.twig
 *             controller?: scalar|Param|null, // Use custom controller instead of the default one to display a content matching your rules. You can use the controller reference notation supported by Symfony.
 *             match?: array<mixed>,
 *             params?: array<mixed>,
 *         }>>,
 *         user_forgot_password?: array{ // User forgot password configuration
 *             templates?: array{
 *                 form?: scalar|Param|null, // Template to use for forgot password form rendering.
 *                 mail?: scalar|Param|null, // Template to use for forgot password mail with reset link.
 *             },
 *         },
 *         user_forgot_password_success?: array{ // User forgot password success configuration
 *             templates?: array{
 *                 form?: scalar|Param|null, // Template to use for success forgot password form rendering.
 *             },
 *         },
 *         user_forgot_password_login?: array{ // User forgot password with login configuration
 *             templates?: array{
 *                 form?: scalar|Param|null, // Template to use for forgot password with login form .
 *             },
 *         },
 *         user_reset_password?: array{ // User reset password configuration
 *             templates?: array{
 *                 form?: scalar|Param|null, // Template to use for reset password form rendering.
 *                 invalid_link?: scalar|Param|null, // Template to use for error with invalid reset link.
 *                 success?: scalar|Param|null, // Template to use for reset password success view.
 *             },
 *         },
 *         user_invitation?: array{ // User invitation configuration
 *             hash_expiration_time?: scalar|Param|null, // Default: "P2D"
 *             templates?: array{ // User invitation templates.
 *                 form?: scalar|Param|null, // Template to use for registration form rendering.
 *                 mail?: scalar|Param|null, // Template to use for registration confirmation rendering.
 *             },
 *         },
 *         search?: array{
 *             suggestion?: array{
 *                 min_query_length?: int|Param, // The minimum length of the query string needed to trigger suggestions. Minimum value is 3. // Default: 3
 *                 result_limit?: int|Param, // The maximum number of suggestion results to return. Minimum value is 5. // Default: 5
 *             },
 *         },
 *         search_view?: array<array<array{ // Default: []
 *             template?: scalar|Param|null, // Your template path, as MyBundle:subdir:my_template.html.twig
 *             controller?: scalar|Param|null, // Use custom controller instead of the default one to display a content matching your rules. You can use the controller reference notation supported by Symfony.
 *             match?: array<mixed>,
 *             params?: array<mixed>,
 *         }>>,
 *         notifier?: array{
 *             subscriptions?: array<array{ // Default: []
 *                 channels?: list<scalar|Param|null>,
 *             }>,
 *         },
 *         ng_content_view?: array<array<array{ // Default: []
 *             extends?: scalar|Param|null, // Extended view type/name, for example full/article
 *             template?: scalar|Param|null, // Your template path, as @App/my_template.html.twig
 *             controller?: scalar|Param|null, // Use custom controller instead of the default one to display a content matching your rules. You can use the controller reference notation supported by Symfony.
 *             redirect?: array{
 *                 target?: scalar|Param|null,
 *                 permanent?: scalar|Param|null, // Default: false
 *                 keep_request_method?: scalar|Param|null, // Default: false
 *                 absolute?: scalar|Param|null, // Default: false
 *                 target_parameters?: array<mixed>,
 *             },
 *             permanent_redirect?: scalar|Param|null, // Set up permanent redirect. You can use the expression language here as well.
 *             temporary_redirect?: scalar|Param|null, // Set up temporary redirect. You can use the expression language here as well.
 *             match?: array<mixed>,
 *             queries?: array<Param|string|array{ // Default: ["NG_DEFAULT_QUERIES_VALUE"]
 *                 query_type?: scalar|Param|null, // Name of the QueryType implementation
 *                 use_filter?: scalar|Param|null, // Whether to use FilterService of FindService
 *                 max_per_page?: scalar|Param|null, // Number of results per page when using pager
 *                 page?: scalar|Param|null, // Current page when using pager
 *                 parameters?: array<mixed>,
 *                 named_query?: scalar|Param|null, // Name of the configured query
 *             }>,
 *             params?: array<mixed>,
 *             ...<string, mixed>
 *         }>>,
 *         ng_site_api?: array{ // Site API configuration
 *             site_api_is_primary_content_view?: bool|Param, // Controls whether Site API content view should be used as the primary content view
 *             fallback_to_secondary_content_view?: bool|Param, // Controls fallback content view rendering between primary and secondary content view (Site API or Ibexa CMS)
 *             fallback_without_subrequest?: bool|Param, // Controls whether secondary content view fallback should use a subrequest
 *             richtext_embed_without_subrequest?: bool|Param, // Controls whether RichText embed rendering should use a subrequest
 *             use_always_available_fallback?: bool|Param, // Controls missing translation fallback to main language marked as always available
 *             show_hidden_items?: bool|Param, // Controls whether hidden Locations and Content items will be shown by default
 *             fail_on_missing_field?: bool|Param, // Controls failing on a missing Content Field
 *             render_missing_field_info?: bool|Param, // Controls rendering useful debug information in place of a missing field
 *             enable_internal_view_route?: bool|Param, // Controls whether internal Content view route will work (applies for a frontend siteaccess only)
 *             redirect_internal_view_route_to_url_alias?: bool|Param, // Controls whether internal Content view route will redirect to URL alias route
 *             cross_siteaccess_content?: array{ // Cross-siteaccess Content configuration
 *                 enabled?: bool|Param, // Controls whether cross-siteaccess Content will be enabled
 *                 external_subtree_roots?: list<int|Param>,
 *                 included_siteaccesses?: list<scalar|Param|null>,
 *                 included_siteaccess_groups?: list<scalar|Param|null>,
 *                 excluded_siteaccesses?: list<scalar|Param|null>,
 *                 excluded_siteaccess_groups?: list<scalar|Param|null>,
 *                 prefer_main_language?: bool|Param, // Controls whether the main language should be preferred
 *                 ...<string, mixed>
 *             },
 *             named_objects?: array{ // Named objects configuration
 *                 content?: array<scalar|Param|null>,
 *                 locations?: array<scalar|Param|null>,
 *                 tags?: array<scalar|Param|null>,
 *             },
 *             named_queries?: array<array{ // Default: []
 *                 query_type?: scalar|Param|null, // Name of the QueryType implementation
 *                 use_filter?: scalar|Param|null, // Whether to use FilterService of FindService // Default: true
 *                 max_per_page?: scalar|Param|null, // Number of results per page when using pager // Default: 25
 *                 page?: scalar|Param|null, // Current page when using pager // Default: 1
 *                 parameters?: array<mixed>,
 *             }>,
 *         },
 *     }>,
 * }
 * @psalm-type IbexaIoConfig = array{
 *     metadata_handlers?: array<array{ // Default: []
 *         flysystem?: array{ // Handler based on league/flysystem, an abstract filesystem library. Yes, the metadata handler and binarydata handler look the same; it is NOT a mistake :)
 *             adapter?: scalar|Param|null, // Flysystem adapter identifier. Should be configured using oneup flysystem bundle. Yes, the same adapter can be used for a binarydata and metadata handler
 *         },
 *         legacy_dfs_cluster?: array{ // A MySQL based handler, compatible with the legacy DFS one, that stores metadata in the ibexa_dfs_file table
 *             connection?: scalar|Param|null, // Doctrine connection service
 *         },
 *     }>,
 *     binarydata_handlers?: array<array{ // Default: []
 *         flysystem?: array{ // Handler based on league/flysystem, an abstract filesystem library. Yes, the metadata handler and binarydata handler look the same; it is NOT a mistake :)
 *             adapter?: scalar|Param|null, // Flysystem adapter identifier. Should be configured using oneup flysystem bundle. Yes, the same adapter can be used for a binarydata and metadata handler
 *         },
 *     }>,
 * }
 * @psalm-type IbexaRestConfig = array{
 *     strict_mode?: bool|Param, // Throw exceptions for missing normalizers. // Default: "%kernel.debug%"
 *     badges?: list<array{ // Default: []
 *         tag?: string|Param,
 *         editions?: list<string|Param>,
 *     }>,
 *     system?: array<array{ // Default: []
 *         rest_root_resources?: list<array{ // Default: []
 *             mediaType?: scalar|Param|null,
 *             href?: scalar|Param|null,
 *         }>,
 *     }>,
 * }
 * @psalm-type IbexaSolrConfig = array{
 *     endpoints?: array<array{ // Default: []
 *         dsn?: scalar|Param|null, // Default: null
 *         scheme?: scalar|Param|null, // Default: "http"
 *         host?: scalar|Param|null, // Default: "127.0.0.1"
 *         port?: scalar|Param|null, // Default: 8983
 *         user?: scalar|Param|null, // Default: null
 *         pass?: scalar|Param|null, // Default: null
 *         path?: scalar|Param|null, // Default: "/solr"
 *         core?: scalar|Param|null,
 *     }>,
 *     version?: scalar|Param|null, // Version of the Solr Search Engine in use. Solr 10 is the only supported version // Default: "10.0.0"
 *     default_connection?: scalar|Param|null, // Name of the default connection
 *     connections?: array<array{ // Default: []
 *         distribution_strategy?: "standalone"|"cloud"|Param, // Default: "standalone"
 *         entry_endpoints?: list<scalar|Param|null>,
 *         mapping?: array{ // Defines a map of translation language codes and Solr endpoint names for Content index. Optionally, you can define default and main translations endpoints. Default one will be used for a translation if it is not explicitly mapped, and main translations will be used for indexing translations in the main languages. If single endpoint name is given, it will be used as a shortcut to define the default endpoint.
 *             translations?: array<scalar|Param|null>,
 *             default?: scalar|Param|null, // Default endpoint will be used for indexing documents of a translation that is not explicitly mapped. This setting is optional. // Default: null
 *             main_translations?: scalar|Param|null, // Main translations endpoint will be used to index documents of translations in the main languages This setting is optional. Use it to reduce the number of Solr endpoints that the query is distributed to when using always available fallback or searching only on the main languages. Make sure the main_translations endpoint is not used in any other context, otherwise results might be duplicated. // Default: null
 *         },
 *         indexing_depth?: array{ // Maximum level of the related content which is included while indexing content item.
 *             default?: int|Param, // Default value indexing depth // Default: 0
 *             content_type?: array<int|Param>,
 *         },
 *         boost_factors?: array{ // Index-time field boost factor mapping. Note: Changes to this configuration are not reflected on the Solr index without manually re-indexing the affected content or executing a full re-index. To avoid that a future version might apply boost factors on the query instead (also known as query-time boost).
 *             content_type?: array<float|Param>,
 *             field_definition?: array<array<float|Param>>,
 *             meta_field?: array<array<float|Param>>,
 *         },
 *         ...<string, mixed>
 *     }>,
 *     http_client?: array{ // Configuration settings for HTTP Client used to communicate with Solr instance
 *         timeout?: int|Param, // HTTP Client timeout // Default: 10
 *         max_retries?: int|Param, // HTTP Client max retries after failure // Default: 3
 *     },
 * }
 * @psalm-type IbexaSystemInfoConfig = array{
 *     system_info?: array{ // System info configuration, provided by "ez-support-tools" package
 *         powered_by?: array{ // Control if system should generate a powered by header to promote Cohesivo usage
 *             enabled?: bool|Param, // Activate/Deactivate powered by header // Default: true
 *         },
 *     },
 * }
 * @psalm-type IbexaDoctrineSchemaConfig = array{
 *     tables?: array{
 *         options?: list<scalar|Param|null>,
 *     },
 *     connection?: array{
 *         reconnect?: bool|Param, // Open a lost connection again and repeat the read that failed, outside transactions. What was set on the old connection is lost. // Default: false
 *         deadlock_retries?: int|Param, // How often a single statement is sent again after a deadlock, outside transactions. 0: never. // Default: 0
 *         deadlock_retry_wait?: int|Param, // Milliseconds between two tries. // Default: 50
 *         slow_query_threshold?: int|Param, // Log statements that take this many milliseconds or more, without their values. 0 logs none. // Default: 0
 *     },
 *     sqlite?: array{
 *         enabled?: bool|Param, // false: SQLite files get Doctrine's own driver. The environment variable EXP_SQLITE_DRIVER=off does the same. // Default: true
 *         wal?: "auto"|"on"|"off"|Param, // auto: change a database on a local disk to WAL mode; on: on any disk; off: never change the mode // Default: "auto"
 *         lock_directory?: scalar|Param|null, // Absolute path of the directory for the lock files; empty: next to the database. With Exponential on the same database, the directory its SQLiteLockDirectory names. // Default: ""
 *         foreign_keys?: bool|Param, // true: SQLite checks the foreign keys of the tables. Look for rows without a counterpart first, see the README. // Default: false
 *         transaction_wait?: int|Param, // Seconds the start of a transaction waits for other writers, in a web request // Default: 25
 *         cli_transaction_wait?: int|Param, // The same on the command line // Default: 300
 *         statement_wait?: int|Param, // Milliseconds a single statement waits for a lock, in a web request // Default: 5000
 *         cli_statement_wait?: int|Param, // The same on the command line // Default: 30000
 *     },
 * }
 * @psalm-type IbexaDesignEngineConfig = array{
 *     design_list?: array<list<scalar|Param|null>>,
 *     templates_theme_paths?: array<list<scalar|Param|null>>,
 *     templates_override_paths?: list<scalar|Param|null>,
 *     disable_assets_pre_resolution?: bool|Param, // If set to true, assets path won't be pre-resolved at compile time. // Default: "%kernel.debug%"
 * }
 * @psalm-type IbexaStandardDesignConfig = array{
 *     override_kernel_templates?: bool|Param, // Enable this to prepend Kernel default template paths with @ibexadesign namespace // Default: false
 * }
 * @psalm-type IbexaFieldtypeRichtextConfig = array{
 *     enabled_attribute_types?: list<scalar|Param|null>,
 *     custom_tags?: array<array{ // Default: []
 *         template?: scalar|Param|null,
 *         icon?: scalar|Param|null, // Default: null
 *         is_inline?: scalar|Param|null, // Default: false
 *         label?: scalar|Param|null, // Default: null
 *         description?: scalar|Param|null, // Default: null
 *         attributes?: array<array{ // Default: []
 *             type?: scalar|Param|null,
 *             label?: scalar|Param|null, // Default: null
 *             required?: bool|Param, // Default: false
 *             default_value?: scalar|Param|null, // Default: null
 *             choices?: list<scalar|Param|null>,
 *             ...<string, mixed>
 *         }>,
 *     }>,
 *     custom_styles?: array<array{ // Default: []
 *         template?: scalar|Param|null, // Default: null
 *         inline?: scalar|Param|null, // Default: false
 *     }>,
 *     alloy_editor?: array{
 *         extra_plugins?: list<scalar|Param|null>,
 *         extra_buttons?: array<list<scalar|Param|null>>,
 *         native_attributes?: array<list<scalar|Param|null>>,
 *     },
 * }
 * @psalm-type OverblogGraphqlConfig = array{
 *     batching_method?: "relay"|"apollo"|Param, // Default: "relay"
 *     definitions?: array{
 *         argument_class?: scalar|Param|null, // Default: "Overblog\\GraphQLBundle\\Definition\\Argument"
 *         default_field_resolver?: scalar|Param|null, // Default: "Overblog\\GraphQLBundle\\Resolver\\FieldResolver"
 *         class_namespace?: scalar|Param|null, // Default: "Overblog\\GraphQLBundle\\__DEFINITIONS__"
 *         cache_dir?: scalar|Param|null, // Default: null
 *         cache_dir_permissions?: scalar|Param|null, // Default: null
 *         use_classloader_listener?: bool|Param, // Default: true
 *         auto_compile?: scalar|Param|null, // Default: true
 *         show_debug_info?: bool|Param, // Show some performance stats in extensions // Default: false
 *         config_validation?: bool|Param, // Default: true
 *         schema?: array<array{ // Default: []
 *             query?: scalar|Param|null, // Default: null
 *             mutation?: scalar|Param|null, // Default: null
 *             subscription?: scalar|Param|null, // Default: null
 *             types?: list<scalar|Param|null>,
 *         }>,
 *         mappings?: array{
 *             auto_discover?: bool|array{
 *                 bundles?: bool|Param, // Default: false
 *                 root_dir?: bool|Param, // Default: false
 *                 built_in?: bool|Param, // Default: true
 *             },
 *             types?: list<array{ // Default: []
 *                 types?: list<"yaml"|"graphql"|"annotation"|"attribute"|Param>,
 *                 dir?: scalar|Param|null, // Default: null
 *                 suffix?: scalar|Param|null, // Default: ".types"
 *                 ...<string, mixed>
 *             }>,
 *         },
 *         builders?: array{
 *             field?: list<array{ // Default: []
 *                 alias?: scalar|Param|null,
 *                 class?: scalar|Param|null,
 *             }>,
 *             fields?: list<array{ // Default: []
 *                 alias?: scalar|Param|null,
 *                 class?: scalar|Param|null,
 *             }>,
 *             args?: list<array{ // Default: []
 *                 alias?: scalar|Param|null,
 *                 class?: scalar|Param|null,
 *             }>,
 *         },
 *     },
 *     errors_handler?: bool|array{
 *         enabled?: bool|Param, // Default: true
 *         internal_error_message?: scalar|Param|null, // Default: "Internal server Error"
 *         rethrow_internal_exceptions?: bool|Param, // Default: false
 *         debug?: bool|Param, // Default: true
 *         log?: bool|Param, // Default: true
 *         logger_service?: scalar|Param|null, // Default: "logger"
 *         map_exceptions_to_parent?: bool|Param, // Default: false
 *         exceptions?: array{
 *             warnings?: list<scalar|Param|null>,
 *             errors?: list<scalar|Param|null>,
 *         },
 *     },
 *     services?: array{
 *         executor?: scalar|Param|null, // Default: "Overblog\\GraphQLBundle\\Executor\\Executor"
 *         promise_adapter?: scalar|Param|null, // Default: "GraphQL\\Executor\\Promise\\Adapter\\SyncPromiseAdapter"
 *         expression_language?: scalar|Param|null, // Default: "Overblog\\GraphQLBundle\\ExpressionLanguage\\ExpressionLanguage"
 *         cache_expression_language_parser?: scalar|Param|null,
 *     },
 *     security?: array{
 *         query_max_depth?: scalar|Param|null, // Disabled if equal to false. // Default: 0
 *         query_max_complexity?: scalar|Param|null, // Disabled if equal to false. // Default: 0
 *         enable_introspection?: bool|Param, // Default: true
 *         handle_cors?: bool|Param, // Default: false
 *     },
 *     doctrine?: array{
 *         types_mapping?: list<scalar|Param|null>,
 *     },
 *     profiler?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *         query_match?: scalar|Param|null, // Default: null
 *     },
 * }
 * @psalm-type TwigExtraConfig = array{
 *     cache?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *     },
 *     html?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *     },
 *     markdown?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *     },
 *     intl?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *     },
 *     cssinliner?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *     },
 *     inky?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *     },
 *     string?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *     },
 *     commonmark?: array{
 *         renderer?: array{ // Array of options for rendering HTML.
 *             block_separator?: scalar|Param|null,
 *             inner_separator?: scalar|Param|null,
 *             soft_break?: scalar|Param|null,
 *         },
 *         html_input?: "strip"|"allow"|"escape"|Param, // How to handle HTML input.
 *         allow_unsafe_links?: bool|Param, // Remove risky link and image URLs by setting this to false. // Default: true
 *         max_nesting_level?: int|Param, // The maximum nesting level for blocks. // Default: 9223372036854775807
 *         max_delimiters_per_line?: int|Param, // The maximum number of strong/emphasis delimiters per line. // Default: 9223372036854775807
 *         slug_normalizer?: array{ // Array of options for configuring how URL-safe slugs are created.
 *             instance?: mixed,
 *             max_length?: int|Param, // Default: 255
 *             unique?: mixed,
 *         },
 *         commonmark?: array{ // Array of options for configuring the CommonMark core extension.
 *             enable_em?: bool|Param, // Default: true
 *             enable_strong?: bool|Param, // Default: true
 *             use_asterisk?: bool|Param, // Default: true
 *             use_underscore?: bool|Param, // Default: true
 *             unordered_list_markers?: list<scalar|Param|null>,
 *         },
 *         ...<string, mixed>
 *     },
 * }
 * @psalm-type BabdevPagerfantaConfig = array{
 *     default_view?: scalar|Param|null, // Default: "default"
 *     default_sequential_view?: scalar|Param|null, // The view to render pagers which the default view cannot render (i.e. cursor pagers with a numbered view), defaults to the "<default_view>_sequential" view when one exists // Default: null
 *     default_twig_template?: scalar|Param|null, // Default: "@BabDevPagerfanta/default.html.twig"
 *     exceptions_strategy?: array{
 *         out_of_range_page?: "to_http_not_found"|"custom"|Param, // Default: "to_http_not_found"
 *         not_valid_current_page?: "to_http_not_found"|"custom"|Param, // Default: "to_http_not_found"
 *         invalid_cursor?: "to_http_bad_request"|"custom"|Param, // Default: "to_http_bad_request"
 *     },
 * }
 * @psalm-type LexikJwtAuthenticationConfig = array{
 *     public_key?: scalar|Param|null, // The key used to sign tokens (useless for HMAC). If not set, the key will be automatically computed from the secret key. // Default: null
 *     additional_public_keys?: list<scalar|Param|null>,
 *     secret_key?: scalar|Param|null, // The key used to sign tokens. It can be a raw secret (for HMAC), a raw RSA/ECDSA key or the path to a file itself being plaintext or PEM. // Default: null
 *     pass_phrase?: scalar|Param|null, // The key passphrase (useless for HMAC) // Default: ""
 *     token_ttl?: scalar|Param|null, // Default: 3600
 *     allow_no_expiration?: bool|Param, // Allow tokens without "exp" claim (i.e. indefinitely valid, no lifetime) to be considered valid. Caution: usage of this should be rare. // Default: false
 *     clock_skew?: scalar|Param|null, // Default: 0
 *     encoder?: array{
 *         service?: scalar|Param|null, // Default: "lexik_jwt_authentication.encoder.lcobucci"
 *         signature_algorithm?: scalar|Param|null, // Default: "RS256"
 *     },
 *     user_id_claim?: scalar|Param|null, // Default: "username"
 *     token_extractors?: array{
 *         authorization_header?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: true
 *             prefix?: scalar|Param|null, // Default: "Bearer"
 *             name?: scalar|Param|null, // Default: "Authorization"
 *         },
 *         cookie?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: false
 *             name?: scalar|Param|null, // Default: "BEARER"
 *         },
 *         query_parameter?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: false
 *             name?: scalar|Param|null, // Default: "bearer"
 *         },
 *         split_cookie?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: false
 *             cookies?: list<scalar|Param|null>,
 *         },
 *     },
 *     remove_token_from_body_when_cookies_used?: scalar|Param|null, // Default: true
 *     set_cookies?: array<array{ // Default: []
 *         lifetime?: scalar|Param|null, // The cookie lifetime. If null, the "token_ttl" option value will be used // Default: null
 *         samesite?: "none"|"lax"|"strict"|Param, // Default: "lax"
 *         path?: scalar|Param|null, // Default: "/"
 *         domain?: scalar|Param|null, // Default: null
 *         secure?: scalar|Param|null, // Default: true
 *         httpOnly?: scalar|Param|null, // Default: true
 *         partitioned?: scalar|Param|null, // Default: false
 *         split?: list<scalar|Param|null>,
 *     }>,
 *     api_platform?: bool|array{ // API Platform compatibility: add check_path in OpenAPI documentation.
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         check_path?: scalar|Param|null, // The login check path to add in OpenAPI. // Default: null
 *         username_path?: scalar|Param|null, // The path to the username in the JSON body. // Default: null
 *         password_path?: scalar|Param|null, // The path to the password in the JSON body. // Default: null
 *     },
 *     access_token_issuance?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         signature?: array{
 *             algorithm?: scalar|Param|null, // The algorithm use to sign the access tokens.
 *             key?: scalar|Param|null, // The signature key. It shall be JWK encoded.
 *         },
 *         encryption?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: false
 *             key_encryption_algorithm?: scalar|Param|null, // The key encryption algorithm is used to encrypt the token.
 *             content_encryption_algorithm?: scalar|Param|null, // The key encryption algorithm is used to encrypt the token.
 *             key?: scalar|Param|null, // The encryption key. It shall be JWK encoded.
 *         },
 *     },
 *     access_token_verification?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         signature?: array{
 *             header_checkers?: list<scalar|Param|null>,
 *             claim_checkers?: list<scalar|Param|null>,
 *             mandatory_claims?: list<scalar|Param|null>,
 *             allowed_algorithms?: list<scalar|Param|null>,
 *             keyset?: scalar|Param|null, // The signature keyset. It shall be JWKSet encoded.
 *         },
 *         encryption?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: false
 *             continue_on_decryption_failure?: bool|Param, // If enable, non-encrypted tokens or tokens that failed during decryption or verification processes are accepted. // Default: false
 *             header_checkers?: list<scalar|Param|null>,
 *             allowed_key_encryption_algorithms?: list<scalar|Param|null>,
 *             allowed_content_encryption_algorithms?: list<scalar|Param|null>,
 *             keyset?: scalar|Param|null, // The encryption keyset. It shall be JWKSet encoded.
 *         },
 *     },
 *     blocklist_token?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         cache?: scalar|Param|null, // Storage to track blocked tokens // Default: "cache.app"
 *     },
 * }
 * @psalm-type IbexaTwigComponentsConfig = array<array<array{ // Default: []
 *     type?: scalar|Param|null,
 *     priority?: scalar|Param|null, // Default: 0
 *     arguments?: list<mixed>,
 * }>>
 * @psalm-type IbexaMessengerConfig = array{
 *     transport_dsn?: scalar|Param|null, // The DSN of the transport, as expected by Symfony Messenger transport factory. // Default: "doctrine://ibexa.current?table_name=ibexa_messenger_messages&auto_setup=false"
 *     deduplication_lock_storage?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *         type?: "doctrine"|"custom"|"service"|Param, // Doctrine DBAL primary connection or custom service // Default: "doctrine"
 *         service?: scalar|Param|null, // The service ID of a custom Lock Store, if "service" type is selected // Default: null
 *         dsn?: scalar|Param|null, // The DSN of the lock store, if "custom" type is selected // Default: null
 *     },
 * }
 * @psalm-type TwigComponentConfig = array{
 *     defaults?: array<Param|string|array{ // Default: ["__deprecated__use_old_naming_behavior"]
 *         template_directory?: scalar|Param|null, // Default: "components"
 *         name_prefix?: scalar|Param|null, // Default: ""
 *     }>,
 *     anonymous_template_directory?: scalar|Param|null, // Defaults to `components`
 *     profiler?: bool|array{ // Enables the profiler for Twig Component
 *         enabled?: bool|Param, // Default: "%kernel.debug%"
 *         collect_components?: bool|Param, // Collect components instances // Default: true
 *     },
 *     controllers_json?: scalar|Param|null, // Deprecated: The "twig_component.controllers_json" config option is deprecated, and will be removed in 3.0. // Default: null
 * }
 * @psalm-type ApiPlatformConfig = array{
 *     title?: scalar|Param|null, // The title of the API. // Default: ""
 *     description?: scalar|Param|null, // The description of the API. // Default: ""
 *     version?: scalar|Param|null, // The version of the API. // Default: "0.0.0"
 *     show_webby?: bool|Param, // If true, show Webby on the documentation page // Default: true
 *     use_symfony_listeners?: bool|Param, // Uses Symfony event listeners instead of the ApiPlatform\Symfony\Controller\MainController. // Default: false
 *     name_converter?: scalar|Param|null, // Specify a name converter to use. // Default: null
 *     asset_package?: scalar|Param|null, // Specify an asset package name to use. // Default: null
 *     path_segment_name_generator?: scalar|Param|null, // Specify a path name generator to use. // Default: "api_platform.metadata.path_segment_name_generator.underscore"
 *     inflector?: scalar|Param|null, // Specify an inflector to use. // Default: "api_platform.metadata.inflector"
 *     validator?: array{
 *         serialize_payload_fields?: mixed, // Set to null to serialize all payload fields when a validation error is thrown, or set the fields you want to include explicitly. // Default: []
 *     },
 *     jsonapi?: array{
 *         use_iri_as_id?: bool|Param, // Set to true to use IRIs instead of entity identifiers as the "id" field in JSON:API responses. Defaults to false, which uses the entity identifier and exposes the IRI as "links.self". // Default: false
 *         allow_client_generated_id?: bool|Param, // Allow client-generated IDs on JSON:API POST per https://jsonapi.org/format/#crud-creating-client-ids. Off by default to prevent id spoofing on public endpoints. // Default: false
 *     },
 *     eager_loading?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *         fetch_partial?: bool|Param, // Fetch only partial data according to serialization groups. If enabled, Doctrine ORM entities will not work as expected if any of the other fields are used. // Default: false
 *         max_joins?: int|Param, // Max number of joined relations before EagerLoading throws a RuntimeException // Default: 30
 *         force_eager?: bool|Param, // Force join on every relation. If disabled, it will only join relations having the EAGER fetch mode. // Default: true
 *     },
 *     handle_symfony_errors?: bool|Param, // Allows to handle symfony exceptions. // Default: false
 *     enable_swagger?: bool|Param, // Enable the Swagger documentation and export. // Default: true
 *     enable_json_streamer?: bool|Param, // Enable json streamer. // Default: true
 *     enable_swagger_ui?: bool|Param, // Enable Swagger UI // Default: true
 *     enable_re_doc?: bool|Param, // Enable ReDoc // Default: true
 *     enable_scalar?: bool|Param, // Enable Scalar API Reference // Default: true
 *     enable_entrypoint?: bool|Param, // Enable the entrypoint // Default: true
 *     enable_docs?: bool|Param, // Enable the docs // Default: true
 *     enable_head_request_optimization?: bool|Param, // Skip response body construction on HEAD requests so collections are not iterated. Disable to process HEAD identically to GET. // Default: true
 *     enable_profiler?: bool|Param, // Enable the data collector and the WebProfilerBundle integration. // Default: true
 *     enable_phpdoc_parser?: bool|Param, // Enable resource metadata collector using PHPStan PhpDocParser. // Default: true
 *     collection?: array{
 *         exists_parameter_name?: scalar|Param|null, // The name of the query parameter to filter on nullable field values. // Default: "exists"
 *         order?: scalar|Param|null, // The default order of results. // Default: "ASC"
 *         order_parameter_name?: scalar|Param|null, // The name of the query parameter to order results. // Default: "order"
 *         order_nulls_comparison?: "nulls_smallest"|"nulls_largest"|"nulls_always_first"|"nulls_always_last"|Param|null, // The nulls comparison strategy. // Default: null
 *         pagination?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: true
 *             page_parameter_name?: scalar|Param|null, // The default name of the parameter handling the page number. // Default: "page"
 *             enabled_parameter_name?: scalar|Param|null, // The name of the query parameter to enable or disable pagination. // Default: "pagination"
 *             items_per_page_parameter_name?: scalar|Param|null, // The name of the query parameter to set the number of items per page. // Default: "itemsPerPage"
 *             partial_parameter_name?: scalar|Param|null, // The name of the query parameter to enable or disable partial pagination. // Default: "partial"
 *         },
 *     },
 *     mapping?: array{
 *         imports?: list<scalar|Param|null>,
 *         paths?: list<scalar|Param|null>,
 *     },
 *     serializer?: array{
 *         hydra_prefix?: bool|Param, // Use the "hydra:" prefix. // Default: false
 *     },
 *     doctrine?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *     },
 *     doctrine_mongodb_odm?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *     },
 *     oauth?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         clientId?: scalar|Param|null, // The oauth client id. // Default: ""
 *         clientSecret?: scalar|Param|null, // The OAuth client secret. Never use this parameter in your production environment. It exposes crucial security information. This feature is intended for dev/test environments only. Enable "oauth.pkce" instead // Default: ""
 *         pkce?: bool|Param, // Enable the oauth PKCE. // Default: false
 *         type?: scalar|Param|null, // The oauth type. // Default: "oauth2"
 *         flow?: scalar|Param|null, // The oauth flow grant type. // Default: "application"
 *         tokenUrl?: scalar|Param|null, // The oauth token url. // Default: ""
 *         authorizationUrl?: scalar|Param|null, // The oauth authentication url. // Default: ""
 *         refreshUrl?: scalar|Param|null, // The oauth refresh url. // Default: ""
 *         scopes?: list<scalar|Param|null>,
 *     },
 *     graphql?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *         default_ide?: scalar|Param|null, // Default: "graphiql"
 *         graphiql?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: true
 *         },
 *         introspection?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: true
 *         },
 *         max_query_depth?: int|Param, // Default: 20
 *         max_query_complexity?: int|Param, // Default: 500
 *         nesting_separator?: scalar|Param|null, // The separator to use to filter nested fields. // Default: "_"
 *         collection?: array{
 *             pagination?: bool|array{
 *                 enabled?: bool|Param, // Resolved at compile time // Default: true
 *             },
 *         },
 *     },
 *     swagger?: array{
 *         persist_authorization?: bool|Param, // Persist the SwaggerUI Authorization in the localStorage. // Default: false
 *         with_credentials?: bool|Param, // Send credentials (cookies, authorization headers) on Swagger UI cross-origin requests (e.g. when running behind Cloudflare Access). // Default: false
 *         versions?: list<scalar|Param|null>,
 *         api_keys?: array<array{ // Default: []
 *             name?: scalar|Param|null, // The name of the header or query parameter containing the api key.
 *             type?: "query"|"header"|Param, // Whether the api key should be a query parameter or a header.
 *         }>,
 *         http_auth?: array<array{ // Default: []
 *             scheme?: scalar|Param|null, // The OpenAPI HTTP auth scheme, for example "bearer"
 *             bearerFormat?: scalar|Param|null, // The OpenAPI HTTP bearer format
 *         }>,
 *         swagger_ui_extra_configuration?: mixed, // To pass extra configuration to Swagger UI, like docExpansion or filter. // Default: []
 *     },
 *     http_cache?: array{
 *         public?: bool|Param|null, // To make all responses public by default. // Default: null
 *         invalidation?: bool|array{ // Enable the tags-based cache invalidation system.
 *             enabled?: bool|Param, // Resolved at compile time // Default: false
 *             urls?: list<scalar|Param|null>,
 *             scoped_clients?: list<scalar|Param|null>,
 *             max_header_length?: int|Param, // Max header length supported by the cache server. // Default: 7500
 *             request_options?: mixed, // To pass options to the client charged with the request. // Default: []
 *             purger?: scalar|Param|null, // Specify a purger to use (available values: "api_platform.http_cache.purger.varnish.ban", "api_platform.http_cache.purger.varnish.xkey", "api_platform.http_cache.purger.souin"). // Default: "api_platform.http_cache.purger.varnish"
 *         },
 *     },
 *     mercure?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         hub_url?: scalar|Param|null, // The URL sent in the Link HTTP header. If not set, will default to the URL for MercureBundle's default hub. // Default: null
 *         include_type?: bool|Param, // Always include @type in updates (including delete ones). // Default: false
 *     },
 *     messenger?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *     },
 *     elasticsearch?: bool|array{
 *         enabled?: bool|Param, // Default: false
 *         hosts?: list<scalar|Param|null>,
 *         ssl_ca_bundle?: scalar|Param|null, // Path to the SSL CA bundle file for Elasticsearch SSL verification. // Default: null
 *         ssl_verification?: bool|Param, // Enable or disable SSL verification for Elasticsearch connections. // Default: true
 *         client?: "elasticsearch"|"opensearch"|Param, // The search engine client to use: "elasticsearch" or "opensearch". // Default: "elasticsearch"
 *     },
 *     openapi?: array{
 *         contact?: array{
 *             name?: scalar|Param|null, // The identifying name of the contact person/organization. // Default: null
 *             url?: scalar|Param|null, // The URL pointing to the contact information. MUST be in the format of a URL. // Default: null
 *             email?: scalar|Param|null, // The email address of the contact person/organization. MUST be in the format of an email address. // Default: null
 *         },
 *         termsOfService?: scalar|Param|null, // A URL to the Terms of Service for the API. MUST be in the format of a URL. // Default: null
 *         tags?: list<array{ // Default: []
 *             name?: scalar|Param|null,
 *             description?: scalar|Param|null, // Default: null
 *         }>,
 *         license?: array{
 *             name?: scalar|Param|null, // The license name used for the API. // Default: null
 *             url?: scalar|Param|null, // URL to the license used for the API. MUST be in the format of a URL. // Default: null
 *             identifier?: scalar|Param|null, // An SPDX license expression for the API. The identifier field is mutually exclusive of the url field. // Default: null
 *         },
 *         swagger_ui_extra_configuration?: mixed, // To pass extra configuration to Swagger UI, like docExpansion or filter. // Default: []
 *         scalar_extra_configuration?: mixed, // To pass extra configuration to Scalar API Reference, like theme or darkMode. // Default: []
 *         overrideResponses?: bool|Param, // Whether API Platform adds automatic responses to the OpenAPI documentation. // Default: true
 *         error_resource_class?: scalar|Param|null, // The class used to represent errors in the OpenAPI documentation. // Default: null
 *         validation_error_resource_class?: scalar|Param|null, // The class used to represent validation errors in the OpenAPI documentation. // Default: null
 *     },
 *     maker?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         namespace_prefix?: scalar|Param|null, // Add a prefix to all maker generated classes. e.g set it to "Api" to set the maker namespace to "App\Api\" (if the maker.root_namespace config is App). e.g. App\Api\State\MyStateProcessor // Default: ""
 *     },
 *     mcp?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *         format?: scalar|Param|null, // The serialization format used for MCP tool input/output. Must be a format registered in api_platform.formats (e.g. "jsonld", "json", "jsonapi"). // Default: "jsonld"
 *         servers?: list<scalar|Param|null>,
 *     },
 *     exception_to_status?: array<int|Param>,
 *     formats?: array<array{ // Default: {"jsonld":{"mime_types":["application/ld+json"]}}
 *         mime_types?: list<scalar|Param|null>,
 *     }>,
 *     patch_formats?: array<array{ // Default: {"json":{"mime_types":["application/merge-patch+json"]}}
 *         mime_types?: list<scalar|Param|null>,
 *     }>,
 *     docs_formats?: array<array{ // Default: {"jsonld":{"mime_types":["application/ld+json"]},"jsonopenapi":{"mime_types":["application/vnd.openapi+json"]},"html":{"mime_types":["text/html"]},"yamlopenapi":{"mime_types":["application/vnd.openapi+yaml"]}}
 *         mime_types?: list<scalar|Param|null>,
 *     }>,
 *     error_formats?: array<array{ // Default: {"jsonld":{"mime_types":["application/ld+json"]},"jsonproblem":{"mime_types":["application/problem+json"]},"json":{"mime_types":["application/problem+json","application/json"]}}
 *         mime_types?: list<scalar|Param|null>,
 *     }>,
 *     jsonschema_formats?: list<scalar|Param|null>,
 *     defaults?: array{
 *         uri_template?: mixed,
 *         short_name?: mixed,
 *         description?: mixed,
 *         types?: mixed,
 *         operations?: mixed,
 *         formats?: mixed,
 *         input_formats?: mixed,
 *         output_formats?: mixed,
 *         uri_variables?: mixed,
 *         route_prefix?: mixed,
 *         defaults?: mixed,
 *         requirements?: mixed,
 *         options?: mixed,
 *         stateless?: mixed,
 *         sunset?: mixed,
 *         accept_patch?: mixed,
 *         status?: mixed,
 *         host?: mixed,
 *         schemes?: mixed,
 *         condition?: mixed,
 *         controller?: mixed,
 *         class?: mixed,
 *         url_generation_strategy?: mixed,
 *         deprecation_reason?: mixed,
 *         headers?: mixed,
 *         cache_headers?: mixed,
 *         normalization_context?: mixed,
 *         denormalization_context?: mixed,
 *         collect_denormalization_errors?: mixed,
 *         hydra_context?: mixed,
 *         jsonld_context?: mixed,
 *         openapi?: mixed,
 *         validation_context?: mixed,
 *         filters?: mixed,
 *         mercure?: mixed,
 *         messenger?: mixed,
 *         input?: mixed,
 *         output?: mixed,
 *         order?: mixed,
 *         fetch_partial?: mixed,
 *         force_eager?: mixed,
 *         pagination_client_enabled?: mixed,
 *         pagination_client_items_per_page?: mixed,
 *         pagination_client_partial?: mixed,
 *         pagination_via_cursor?: mixed,
 *         pagination_enabled?: mixed,
 *         pagination_fetch_join_collection?: mixed,
 *         pagination_use_output_walkers?: mixed,
 *         pagination_items_per_page?: mixed,
 *         pagination_maximum_items_per_page?: mixed,
 *         pagination_partial?: mixed,
 *         pagination_type?: mixed,
 *         security?: mixed,
 *         security_message?: mixed,
 *         security_post_denormalize?: mixed,
 *         security_post_denormalize_message?: mixed,
 *         security_post_validation?: mixed,
 *         security_post_validation_message?: mixed,
 *         composite_identifier?: mixed,
 *         exception_to_status?: mixed,
 *         query_parameter_validation_enabled?: mixed,
 *         links?: mixed,
 *         graph_ql_operations?: mixed,
 *         provider?: mixed,
 *         processor?: mixed,
 *         state_options?: mixed,
 *         rules?: mixed,
 *         policy?: mixed,
 *         middleware?: mixed,
 *         parameters?: array<array{ // Default: []
 *             class?: scalar|Param|null, // The parameter class for a named global parameter entry.
 *             key?: mixed,
 *             schema?: mixed,
 *             open_api?: mixed,
 *             provider?: mixed,
 *             filter?: mixed,
 *             property?: mixed,
 *             description?: mixed,
 *             properties?: mixed,
 *             required?: mixed,
 *             priority?: mixed,
 *             hydra?: mixed,
 *             constraints?: mixed,
 *             security?: mixed,
 *             security_message?: mixed,
 *             extra_properties?: mixed,
 *             filter_context?: mixed,
 *             native_type?: mixed,
 *             cast_to_array?: mixed,
 *             cast_to_native_type?: mixed,
 *             cast_fn?: mixed,
 *             default?: mixed,
 *             filter_class?: mixed,
 *             operations?: mixed,
 *             ...<string, mixed>
 *         }>,
 *         strict_query_parameter_validation?: mixed,
 *         hide_hydra_operation?: mixed,
 *         json_stream?: mixed,
 *         throw_on_not_found?: mixed,
 *         extra_properties?: mixed,
 *         map?: mixed,
 *         mcp?: mixed,
 *         route_name?: mixed,
 *         errors?: mixed,
 *         read?: mixed,
 *         deserialize?: mixed,
 *         validate?: mixed,
 *         write?: mixed,
 *         serialize?: mixed,
 *         content_negotiation?: mixed,
 *         priority?: mixed,
 *         route_priority?: mixed,
 *         name?: mixed,
 *         allow_create?: mixed,
 *         item_uri_template?: mixed,
 *         ...<string, mixed>
 *     },
 *     ...<string, mixed>
 * }
 * @psalm-type EzCoreExtraConfig = array{
 *     system?: array<array{ // Default: []
 *         twig_globals?: array<mixed>,
 *     }>,
 * }
 * @psalm-type SentryConfig = array{
 *     dsn?: scalar|Param|null, // If this value is not provided, the SDK will try to read it from the SENTRY_DSN environment variable. If that variable also does not exist, the SDK will not send any events.
 *     register_error_listener?: bool|Param, // Default: true
 *     register_error_handler?: bool|Param, // Default: true
 *     register_monolog_handler?: bool|Param, // EXPERIMENT: automatically push a Sentry handler onto every Monolog channel (requires MonologBundle). // Default: false
 *     logger?: scalar|Param|null, // The service ID of the PSR-3 logger used to log messages coming from the SDK client. Be aware that setting the same logger of the application may create a circular loop when an event fails to be sent. // Default: null
 *     options?: array{
 *         integrations?: mixed, // Default: []
 *         default_integrations?: bool|Param,
 *         prefixes?: list<scalar|Param|null>,
 *         sample_rate?: float|Param, // The sampling factor to apply to events. A value of 0 will deny sending any event, and a value of 1 will send all events.
 *         enable_tracing?: bool|Param,
 *         traces_sample_rate?: float|Param, // The sampling factor to apply to transactions. A value of 0 will deny sending any transaction, and a value of 1 will send all transactions. A value of null disables tracing unless "traces_sampler" is set.
 *         traces_sampler?: scalar|Param|null,
 *         profiles_sample_rate?: float|Param, // The sampling factor to apply to profiles. A value of 0 will deny sending any profiles, and a value of 1 will send all profiles. Profiles are sampled in relation to traces_sample_rate
 *         profiles_sampler?: scalar|Param|null,
 *         profile_session_sample_rate?: float|Param, // The sampling factor to apply to continuous profiling sessions. A value of 0 disables continuous profiling, and a value of 1 profiles every session.
 *         profile_lifecycle?: "manual"|"trace"|Param, // Whether the continuous profiler is started and stopped manually ("manual") or runs while a sampled transaction is active ("trace").
 *         profiler_factory?: scalar|Param|null,
 *         enable_logs?: bool|Param,
 *         log_flush_threshold?: mixed, // Default: null
 *         metric_flush_threshold?: mixed, // Default: null
 *         enable_metrics?: bool|Param, // Default: true
 *         attach_stacktrace?: bool|Param,
 *         attach_metric_code_locations?: bool|Param,
 *         context_lines?: int|Param,
 *         environment?: scalar|Param|null, // Default: "%kernel.environment%"
 *         logger?: scalar|Param|null,
 *         spotlight?: bool|Param,
 *         spotlight_url?: scalar|Param|null,
 *         release?: scalar|Param|null, // Default: "%env(default::SENTRY_RELEASE)%"
 *         org_id?: int|Param,
 *         server_name?: scalar|Param|null,
 *         ignore_exceptions?: list<scalar|Param|null>,
 *         ignore_transactions?: list<scalar|Param|null>,
 *         trace_ignore_status_codes?: list<mixed>,
 *         before_send?: scalar|Param|null,
 *         before_send_transaction?: scalar|Param|null,
 *         before_send_check_in?: scalar|Param|null,
 *         before_send_metrics?: scalar|Param|null,
 *         before_send_log?: scalar|Param|null,
 *         before_send_metric?: scalar|Param|null,
 *         trace_propagation_targets?: mixed,
 *         strict_trace_continuation?: bool|Param,
 *         tags?: array<scalar|Param|null>,
 *         error_types?: scalar|Param|null,
 *         max_breadcrumbs?: int|Param,
 *         max_breadth?: mixed,
 *         send_client_reports?: bool|Param,
 *         before_breadcrumb?: mixed,
 *         in_app_exclude?: list<scalar|Param|null>,
 *         in_app_include?: list<scalar|Param|null>,
 *         send_default_pii?: bool|Param,
 *         data_collection?: array{ // Opts into the data collection options, which replace legacy options such as "send_default_pii". An empty array applies the default of every option, null keeps the legacy options even if an earlier config file opted in.
 *             user_info?: bool|Param,
 *             cookies?: array{
 *                 mode?: "off"|"denyList"|"allowList"|Param,
 *                 terms?: list<scalar|Param|null>,
 *             },
 *             http_headers?: array{
 *                 request?: array{
 *                     mode?: "off"|"denyList"|"allowList"|Param,
 *                     terms?: list<scalar|Param|null>,
 *                 },
 *                 response?: array{
 *                     mode?: "off"|"denyList"|"allowList"|Param,
 *                     terms?: list<scalar|Param|null>,
 *                 },
 *                 ...<string, mixed>
 *             },
 *             http_bodies?: list<"incomingRequest"|"outgoingRequest"|"incomingResponse"|"outgoingResponse"|Param>,
 *             url_query_params?: array{
 *                 mode?: "off"|"denyList"|"allowList"|Param,
 *                 terms?: list<scalar|Param|null>,
 *             },
 *             gen_ai?: array{
 *                 inputs?: bool|Param,
 *                 outputs?: bool|Param,
 *             },
 *             database_query_data?: bool|Param,
 *             queues?: bool|Param,
 *             stack_frame_variables?: bool|array{
 *                 mode?: "off"|"denyList"|"allowList"|Param,
 *                 terms?: list<scalar|Param|null>,
 *             },
 *             frame_context_lines?: int|Param,
 *             ...<string, mixed>
 *         },
 *         max_value_length?: int|Param,
 *         transport?: scalar|Param|null,
 *         http_client?: scalar|Param|null,
 *         http_proxy?: scalar|Param|null,
 *         http_proxy_authentication?: scalar|Param|null,
 *         http_connect_timeout?: float|Param, // The maximum number of seconds to wait while trying to connect to a server. It works only when using the default transport.
 *         http_timeout?: float|Param, // The maximum execution time for the request+response as a whole. It works only when using the default transport.
 *         http_ssl_verify_peer?: bool|Param,
 *         http_ssl_native_ca?: bool|Param,
 *         http_compression?: bool|Param,
 *         http_enable_curl_share_handle?: bool|Param,
 *         capture_silenced_errors?: bool|Param,
 *         max_request_body_size?: "none"|"never"|"small"|"medium"|"always"|Param,
 *         class_serializers?: array<scalar|Param|null>,
 *     },
 *     messenger?: bool|array{
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *         capture_soft_fails?: bool|Param, // Default: true
 *         isolate_breadcrumbs_by_message?: bool|Param, // Default: false
 *         isolate_context_by_message?: bool|Param, // Default: false
 *     },
 *     scheduler?: bool|array{ // Sends cron check-ins for every recurring message of the Symfony Scheduler.
 *         enabled?: bool|Param, // Resolved at compile time // Default: false
 *         excluded_messages?: list<scalar|Param|null>,
 *     },
 *     tracing?: bool|array{
 *         enabled?: bool|Param, // Default: true
 *         dbal?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: true
 *             ignore_prepare_spans?: bool|Param, // Default: false
 *             connections?: list<scalar|Param|null>,
 *         },
 *         twig?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: true
 *         },
 *         cache?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: true
 *         },
 *         http_client?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: true
 *         },
 *         console?: array{
 *             excluded_commands?: list<scalar|Param|null>,
 *         },
 *     },
 * }
 * @psalm-type NetgenContentBrowserConfig = array{
 *     item_types?: array<array{ // Default: []
 *         name?: string|Param,
 *         min_selected?: int|Param, // Default: 1
 *         max_selected?: int|Param, // Default: 0
 *         tree?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: true
 *         },
 *         search?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: true
 *         },
 *         preview?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: true
 *             template?: string|Param,
 *         },
 *         columns?: list<array{ // Default: []
 *             name?: string|Param,
 *             template?: string|Param,
 *             value_provider?: string|Param,
 *         }>,
 *         default_columns?: list<string|Param>,
 *     }>,
 * }
 * @psalm-type NetgenLayoutsConfig = array{
 *     view?: array<array<array<array{ // Default: []
 *         template: string|Param,
 *         match: list<mixed>,
 *         parameters?: list<mixed>,
 *     }>>>,
 *     design?: string|Param, // Default: "standard"
 *     design_list?: array<list<string|Param>>,
 *     default_view_templates?: array<array<string|Param>>,
 *     http_cache?: array{
 *         invalidation?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: true
 *         },
 *         exponential_max_age?: scalar|Param|null, // Longest time in seconds for which a shared cache can keep a page if its layout is read from the tables of Exponential Layouts, as a change made in Exponential does not purge the cache by default. Set to null to keep the lifetime of the page. // Default: 60
 *     },
 *     block_definitions?: array<bool|array{ // Default: []
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *         handler?: string|Param,
 *         config_provider?: string|Param,
 *         name?: string|Param,
 *         icon?: string|Param|null, // Default: null
 *         translatable?: bool|Param, // Default: false
 *         collections?: array{
 *             default?: array{
 *                 valid_item_types?: mixed, // Default: null
 *                 valid_query_types?: mixed, // Default: null
 *             },
 *         },
 *         forms?: array{
 *             full?: bool|array{
 *                 enabled?: bool|Param, // Resolved at compile time // Default: true
 *                 type?: string|Param, // Default: "Netgen\\Layouts\\Block\\Form\\FullEditType"
 *             },
 *             design?: bool|array{
 *                 enabled?: bool|Param, // Resolved at compile time // Default: false
 *                 type?: string|Param, // Default: "Netgen\\Layouts\\Block\\Form\\DesignEditType"
 *             },
 *             content?: bool|array{
 *                 enabled?: bool|Param, // Resolved at compile time // Default: false
 *                 type?: string|Param, // Default: "Netgen\\Layouts\\Block\\Form\\ContentEditType"
 *             },
 *         },
 *         view_types?: array<bool|array{ // Default: []
 *             enabled?: bool|Param, // Resolved at compile time // Default: true
 *             name?: string|Param,
 *             item_view_types?: array<bool|array{ // Default: {"standard":{"name":"Standard","enabled":true}}
 *                 enabled?: bool|Param, // Resolved at compile time // Default: true
 *                 name?: string|Param,
 *             }>,
 *             valid_parameters?: mixed, // Default: null
 *         }>,
 *         defaults?: array{
 *             name?: string|Param, // Default: ""
 *             view_type?: string|Param, // Default: ""
 *             item_view_type?: string|Param, // Default: ""
 *             parameters?: array<mixed>,
 *         },
 *     }>,
 *     block_types?: array<bool|array{ // Default: []
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *         name?: string|Param,
 *         icon?: string|Param|null, // Default: null
 *         definition_identifier?: string|Param,
 *         defaults?: array{
 *             name?: string|Param, // Default: ""
 *             view_type?: string|Param, // Default: ""
 *             item_view_type?: string|Param, // Default: ""
 *             parameters?: array<mixed>,
 *         },
 *     }>,
 *     block_type_groups?: array<bool|array{ // Default: []
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *         name?: string|Param,
 *         priority?: int|Param, // Default: 0
 *         block_types?: list<Param|string|array{ // Default: []
 *             identifier?: string|Param,
 *             priority?: int|Param, // Default: 0
 *         }>,
 *     }>,
 *     layout_types?: array<bool|array{ // Default: []
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *         name?: string|Param,
 *         icon?: string|Param|null, // Default: null
 *         zones?: list<array{ // Default: []
 *             name?: string|Param,
 *             allowed_block_definitions?: list<string|Param>,
 *         }>,
 *     }>,
 *     query_types?: array<bool|array{ // Default: []
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *         name?: string|Param,
 *         priority?: int|Param, // Default: 0
 *         handler?: string|Param,
 *     }>,
 *     pagelayout?: string|Param, // Default: ""
 *     api_keys?: array{
 *         google_maps?: string|Param, // Default: ""
 *     },
 *     value_types?: array<bool|array{ // Default: []
 *         enabled?: bool|Param, // Resolved at compile time // Default: true
 *         name?: string|Param,
 *         manual_items?: bool|Param, // Default: true
 *     }>,
 *     debug?: bool|Param, // Default: false
 *     storage?: "auto"|"exponential"|"platform"|Param, // Tables which hold the layouts. "platform" are the tables of this package, "exponential" are the tables of Exponential Layouts, which are only read. "auto" reads the tables of Exponential Layouts only if the platform has no layouts of its own. // Default: "auto"
 *     exponential_change_check_urls?: list<scalar|Param|null>,
 *     admin?: array{
 *         javascripts?: list<string|Param>,
 *         stylesheets?: list<string|Param>,
 *     },
 *     app?: array{
 *         javascripts?: list<string|Param>,
 *         stylesheets?: list<string|Param>,
 *     },
 *     system?: array<array{ // Default: []
 *         view?: array<array<array<array{ // Default: []
 *             template: string|Param,
 *             match: list<mixed>,
 *             parameters?: list<mixed>,
 *         }>>>,
 *         design?: string|Param, // Default: "standard"
 *         ibexa_component?: array{
 *             default_parent_location?: int|Param, // Default: 2
 *             parent_locations?: list<scalar|Param|null>,
 *         },
 *     }>,
 * }
 * @psalm-type NetgenLayoutsIbexaSiteApiConfig = array{
 *     search_service_adapter?: null|"filter"|"find"|Param, // Default: null
 * }
 * @psalm-type NetgenOpenGraphConfig = array{
 *     system?: array<array{ // Default: []
 *         content_type_handlers?: array<list<array{ // Default: []
 *             handler?: scalar|Param|null,
 *             tag?: scalar|Param|null,
 *             params?: list<mixed>,
 *         }>>,
 *         global_handlers?: list<array{ // Default: []
 *             handler?: scalar|Param|null,
 *             tag?: scalar|Param|null,
 *             params?: list<mixed>,
 *         }>,
 *     }>,
 * }
 * @psalm-type NetgenTagsConfig = array{
 *     system?: array<array{ // Default: []
 *         tag_view?: array{
 *             cache?: bool|Param, // Whether to use tag view page cache or not (Last-Modified based) // Default: true
 *             ttl_cache?: bool|Param, // Whether to use TTL cache for tag view page (i.e. Max-Age response header) // Default: true
 *             default_ttl?: int|Param, // Default TTL cache value for tag view page // Default: 60
 *             template?: scalar|Param|null, // Default template used to generate tag view page // Default: "@NetgenTags/tag/view.html.twig"
 *             path_prefix?: scalar|Param|null, // Default path prefix to use when generating tag view links // Default: "/tags/view"
 *             related_content_list?: array{
 *                 limit?: int|Param, // Number of related content displayed per page in the tag view // Default: 10
 *                 return_content_info?: bool|Param, // Setting to control if ContentInfo objects will be returned instead of Content // Default: true
 *             },
 *         },
 *         tag_view_match?: array<array<array{ // Default: []
 *             template?: scalar|Param|null, // Your template path, as @My/subdir/my_template.html.twig
 *             controller?: scalar|Param|null, // Use custom controller instead of the default one to display a tag matching your rules. You can use the controller reference notation supported by Symfony.
 *             match?: array<mixed>,
 *             params?: array<mixed>,
 *         }>>,
 *         edit_views?: array<array{ // Default: []
 *             identifier?: scalar|Param|null,
 *             name?: scalar|Param|null,
 *             template?: scalar|Param|null, // Default: null
 *         }>,
 *         admin?: array{
 *             pagelayout?: scalar|Param|null, // Default pagelayout template for admin interface // Default: "@NetgenTags/admin/pagelayout.html.twig"
 *             children_limit?: int|Param, // Limit to tag children list in admin interface // Default: 25
 *             search_limit?: int|Param, // Limit to tag search result list in admin interface // Default: 25
 *             tree_limit?: int|Param, // Limit to tag tree children in admin interface // Default: 0
 *             related_content_limit?: int|Param, // Limit to tag related content list in admin interface // Default: 25
 *         },
 *         field?: array{
 *             autocomplete_limit?: int|Param, // Limit to autocomplete list in field edit interface // Default: 25
 *         },
 *     }>,
 * }
 * @psalm-type NgsiteConfig = array{
 *     system?: array<array{ // Default: []
 *         showcase?: array{
 *             rule_priority?: int|Param, // Default: 0
 *             rule_group_uuid?: string|Param, // Default: "00000000-0000-0000-0000-000000000000"
 *             blocks?: array<array{ // Default: []
 *                 title?: string|Param,
 *                 block_definition?: string|Param,
 *                 view_type?: string|Param,
 *                 parameters?: array<scalar|Param|null>,
 *                 item_view_types?: array<string|Param>,
 *                 variable_parameters?: array<string|Param>,
 *                 use_view_content_types?: bool|Param, // Default: true
 *                 excluded_content_types?: array<string|Param>,
 *                 included_content_types?: array<string|Param>,
 *             }>,
 *         },
 *     }>,
 * }
 * @psalm-type NetgenInformationCollectionConfig = array{
 *     system?: array<array{ // Default: []
 *         captcha?: array{
 *             enabled?: bool|Param, // Default: false
 *             override_by_type?: list<array{ // Default: []
 *                 enabled?: bool|Param, // Default: false
 *                 secret?: scalar|Param|null,
 *                 site_key?: scalar|Param|null,
 *                 options?: array{
 *                     action?: scalar|Param|null, // This only available in Captcha V3
 *                     type?: "invisible"|"checkbox"|Param, // Default: "checkbox"
 *                     theme?: "dark"|"light"|Param, // Default: "light"
 *                     size?: "normal"|"compact"|Param, // It is only taken into account if you are using the V2 with checkbox option // Default: "normal"
 *                 },
 *             }>,
 *             secret?: scalar|Param|null,
 *             site_key?: scalar|Param|null,
 *             options?: array{
 *                 action?: scalar|Param|null, // This only available in Captcha V3
 *                 type?: "invisible"|"checkbox"|Param, // Default: "checkbox"
 *                 theme?: "dark"|"light"|Param, // Default: "light"
 *                 size?: "normal"|"compact"|Param, // It is only taken into account if you are using the V2 with checkbox option // Default: "normal"
 *             },
 *         },
 *         actions?: array{
 *             default?: list<scalar|Param|null>,
 *             content_types?: list<list<scalar|Param|null>>,
 *         },
 *         action_config?: array{
 *             auto_responder?: array{
 *                 templates?: array{
 *                     default?: scalar|Param|null,
 *                     content_types?: list<scalar|Param|null>,
 *                 },
 *                 default_variables?: array{
 *                     sender?: scalar|Param|null,
 *                     subject?: scalar|Param|null,
 *                     email_field_identifier?: scalar|Param|null, // Default: "email"
 *                 },
 *             },
 *             email?: array{
 *                 templates?: array{
 *                     default?: scalar|Param|null,
 *                     content_types?: list<scalar|Param|null>,
 *                 },
 *                 attachments?: array{
 *                     enabled?: scalar|Param|null, // Default: true
 *                     content_types?: list<scalar|Param|null>,
 *                 },
 *                 default_variables?: array{
 *                     sender?: scalar|Param|null,
 *                     recipient?: scalar|Param|null,
 *                     subject?: scalar|Param|null,
 *                 },
 *             },
 *         },
 *         export?: array{
 *             csv?: array{
 *                 delimiter?: scalar|Param|null, // Default: ","
 *                 newline?: scalar|Param|null, // Default: "\r\n"
 *                 enclosure?: scalar|Param|null, // Default: "\""
 *             },
 *         },
 *     }>,
 * }
 * @psalm-type NetgenIbexaSearchExtraConfig = array{
 *     indexable_field_type?: array{ // Configure override for field type Indexable interface implementation
 *         ibexa_richtext?: bool|array{
 *             enabled?: bool|Param, // Resolved at compile time // Default: true
 *             short_text_limit?: int|Param, // Maximum number of characters for the indexed short text ('value' string type field) // Default: 256
 *         },
 *     },
 *     use_loading_search_result_extractor?: bool|Param, // Get search result objects by loading them from the persistence layer, instead of reconstructing them from the returned Solr data // Default: true
 *     use_asynchronous_indexing?: bool|Param, // Use asynchronous mechanism to handle repository content indexing // Default: false
 *     fulltext?: array{ // Fulltext configuration
 *         boost?: array<array{ // Default: []
 *             content_types?: array<float|Param>,
 *             raw_fields?: array<float|Param>,
 *             meta_fields?: array<float|Param>,
 *         }>,
 *         meta_fields?: array<list<scalar|Param|null>>,
 *     },
 *     use_page_indexing?: bool|Param, // Use layouts page text indexing // Default: false
 *     page_indexing?: array{ // Page indexing configuration
 *         enabled?: bool|Param, // Use page indexing // Default: false
 *         sites?: array<array{ // Default: []
 *             tree_root_location_id?: int|Param, // Site root Location ID
 *             language_siteaccess_map?: array<scalar|Param|null>,
 *             fields?: list<array<scalar|Param|null>>,
 *             allowed_content_types?: array<scalar|Param|null>,
 *             host?: scalar|Param|null, // Host to index the page from (optional, overrides the host defined for the siteaccess) // Default: null
 *         }>,
 *     },
 * }
 * @psalm-type NetgenIbexaAdminUiExtraConfig = array{
 *     show_siteaccess_urls_outside_configured_content_tree_root?: bool|Param, // Show Siteaccess URLs outside the configured Content tree root in administration's URL tab // Default: false
 *     queues?: bool|array{ // Configure Queues module in administration
 *         enabled?: bool|Param, // Enable the Queues module // Default: true
 *         transports?: list<scalar|Param|null>,
 *     },
 * }
 * @psalm-type NetgenToolbarConfig = array{
 *     default_admin_site_access?: scalar|Param|null, // Default: "%ngsite.admin_siteaccess_name%"
 *     legacy_admin_site_access?: scalar|Param|null, // Default: "ngadminui"
 *     admin_site_access_mapping?: list<scalar|Param|null>,
 * }
 * @psalm-type NetgenIbexaScheduledVisibilityConfig = bool|array{
 *     enabled?: bool|Param, // Default: false
 *     handler?: scalar|Param|null, // Configure handler for scheduled visibility mechanism // Default: "content"
 *     content_types?: bool|array{ // Configure content_types used for scheduled visibility mechanism
 *         all?: bool|Param, // Default: false
 *         allowed?: list<scalar|Param|null>,
 *     },
 *     sections?: array{ // Configure sections used for scheduled visibility mechanism
 *         visible?: array{ // Configure visible section id used for scheduled visibility mechanism
 *             section_id?: int|Param, // Default: 0
 *         },
 *         hidden?: array{ // Configure hidden section id used for scheduled visibility mechanism
 *             section_id?: int|Param, // Default: 0
 *         },
 *     },
 *     object_states?: array{ // Configure object_states used for scheduled visibility mechanism
 *         object_state_group_id?: int|Param, // Default: 0
 *         visible?: array{ // Configure visible object states and groups used for scheduled visibility mechanism
 *             object_state_id?: int|Param, // Default: 0
 *         },
 *         hidden?: array{ // Configure hidden object states and groups used for scheduled visibility mechanism
 *             object_state_id?: int|Param, // Default: 0
 *         },
 *     },
 * }
 * @psalm-type EzPublishLegacyConfig = array{
 *     enabled?: bool|Param, // Default: true
 *     clear_all_spi_cache_on_symfony_clear_cache?: bool|Param, // Default: true
 *     clear_all_spi_cache_from_legacy?: bool|Param, // Default: true
 *     root_dir?: scalar|Param|null,
 *     legacy_aware_routes?: list<scalar|Param|null>,
 *     system?: array<array{ // Default: []
 *         templating?: array{
 *             view_layout?: scalar|Param|null, // Template reference to use as pagelayout while rendering a content view in legacy
 *             module_layout?: scalar|Param|null, // Template reference to use as pagelayout for legacy modules. If not specified, pagelayout from legacy will be used.
 *         },
 *         legacy_mode?: bool|Param, // Whether to use legacy mode or not. If true, will let the legacy kernel handle url aliases.
 *     }>,
 * }
 * @psalm-type IbexaDesignSystemTwigConfig = array{
 *     icon_sprite?: scalar|Param|null, // Public address of the SVG file that contains all icons // Default: "/bundles/ibexaadminuiassets/vendors/ids-assets/dist/img/all-icons.svg"
 * }
 * @psalm-type ExponentialPlatformCustomTagsConfig = array{
 *     tag_set?: "default"|"all"|"none"|Param, // Default: "default"
 *     enabled?: list<scalar|Param|null>,
 *     disabled?: list<scalar|Param|null>,
 *     scopes?: list<scalar|Param|null>,
 *     library_paths?: list<scalar|Param|null>,
 *     color_tokens?: list<scalar|Param|null>,
 *     validation?: bool|Param, // Default: true
 *     assets?: bool|Param, // Default: true
 *     stylesheets?: bool|Param, // Default: true
 *     consent_frame_hosts?: list<scalar|Param|null>,
 * }
 * @psalm-type ConfigType = array{
 *     imports?: ImportsConfig,
 *     parameters?: ParametersConfig,
 *     services?: ServicesConfig,
 *     router?: RouterConfig,
 *     cache?: CacheConfig,
 *     asset?: AssetConfig,
 *     serializer?: SerializerConfig,
 *     validation?: ValidationConfig,
 *     translation?: TranslationConfig,
 *     web_link?: WebLinkConfig,
 *     lock?: LockConfig,
 *     messenger?: MessengerConfig,
 *     semaphore?: SemaphoreConfig,
 *     workflow?: WorkflowConfig,
 *     remote_event?: RemoteEventConfig,
 *     html_sanitizer?: HtmlSanitizerConfig,
 *     type_info?: TypeInfoConfig,
 *     property_access?: PropertyAccessConfig,
 *     property_info?: PropertyInfoConfig,
 *     uid?: UidConfig,
 *     scheduler?: SchedulerConfig,
 *     json_streamer?: JsonStreamerConfig,
 *     asset_mapper?: AssetMapperConfig,
 *     rate_limiter?: RateLimiterConfig,
 *     webhook?: WebhookConfig,
 *     http_client?: HttpClientConfig,
 *     mailer?: MailerConfig,
 *     notifier?: NotifierConfig,
 *     key_management?: KeyManagementConfig,
 *     framework?: FrameworkConfig,
 *     security?: SecurityConfig,
 *     twig?: TwigConfig,
 *     monolog?: MonologConfig,
 *     webpack_encore?: WebpackEncoreConfig,
 *     doctrine?: DoctrineConfig,
 *     doctrine_migrations?: DoctrineMigrationsConfig,
 *     bazinga_js_translation?: BazingaJsTranslationConfig,
 *     fos_js_routing?: FosJsRoutingConfig,
 *     fos_http_cache?: FosHttpCacheConfig,
 *     liip_imagine?: LiipImagineConfig,
 *     nelmio_cors?: NelmioCorsConfig,
 *     oneup_flysystem?: OneupFlysystemConfig,
 *     knp_menu?: KnpMenuConfig,
 *     ibexa?: IbexaConfig,
 *     ibexa_io?: IbexaIoConfig,
 *     ibexa_rest?: IbexaRestConfig,
 *     ibexa_solr?: IbexaSolrConfig,
 *     ibexa_system_info?: IbexaSystemInfoConfig,
 *     ibexa_doctrine_schema?: IbexaDoctrineSchemaConfig,
 *     ibexa_design_engine?: IbexaDesignEngineConfig,
 *     ibexa_standard_design?: IbexaStandardDesignConfig,
 *     ibexa_fieldtype_richtext?: IbexaFieldtypeRichtextConfig,
 *     overblog_graphql?: OverblogGraphqlConfig,
 *     twig_extra?: TwigExtraConfig,
 *     babdev_pagerfanta?: BabdevPagerfantaConfig,
 *     lexik_jwt_authentication?: LexikJwtAuthenticationConfig,
 *     ibexa_twig_components?: IbexaTwigComponentsConfig,
 *     ibexa_messenger?: IbexaMessengerConfig,
 *     twig_component?: TwigComponentConfig,
 *     api_platform?: ApiPlatformConfig,
 *     ez_core_extra?: EzCoreExtraConfig,
 *     sentry?: SentryConfig,
 *     netgen_content_browser?: NetgenContentBrowserConfig,
 *     netgen_layouts?: NetgenLayoutsConfig,
 *     netgen_layouts_ibexa_site_api?: NetgenLayoutsIbexaSiteApiConfig,
 *     netgen_open_graph?: NetgenOpenGraphConfig,
 *     netgen_tags?: NetgenTagsConfig,
 *     ngsite?: NgsiteConfig,
 *     netgen_information_collection?: NetgenInformationCollectionConfig,
 *     netgen_ibexa_search_extra?: NetgenIbexaSearchExtraConfig,
 *     netgen_ibexa_admin_ui_extra?: NetgenIbexaAdminUiExtraConfig,
 *     netgen_toolbar?: NetgenToolbarConfig,
 *     netgen_ibexa_scheduled_visibility?: NetgenIbexaScheduledVisibilityConfig,
 *     ez_publish_legacy?: EzPublishLegacyConfig,
 *     ibexa_design_system_twig?: IbexaDesignSystemTwigConfig,
 *     exponential_platform_custom_tags?: ExponentialPlatformCustomTagsConfig,
 *     "when@behat"?: array{
 *         imports?: ImportsConfig,
 *         parameters?: ParametersConfig,
 *         services?: ServicesConfig,
 *         router?: RouterConfig,
 *         cache?: CacheConfig,
 *         asset?: AssetConfig,
 *         serializer?: SerializerConfig,
 *         validation?: ValidationConfig,
 *         translation?: TranslationConfig,
 *         web_link?: WebLinkConfig,
 *         lock?: LockConfig,
 *         messenger?: MessengerConfig,
 *         semaphore?: SemaphoreConfig,
 *         workflow?: WorkflowConfig,
 *         remote_event?: RemoteEventConfig,
 *         html_sanitizer?: HtmlSanitizerConfig,
 *         type_info?: TypeInfoConfig,
 *         property_access?: PropertyAccessConfig,
 *         property_info?: PropertyInfoConfig,
 *         uid?: UidConfig,
 *         scheduler?: SchedulerConfig,
 *         json_streamer?: JsonStreamerConfig,
 *         asset_mapper?: AssetMapperConfig,
 *         rate_limiter?: RateLimiterConfig,
 *         webhook?: WebhookConfig,
 *         http_client?: HttpClientConfig,
 *         mailer?: MailerConfig,
 *         notifier?: NotifierConfig,
 *         key_management?: KeyManagementConfig,
 *         framework?: FrameworkConfig,
 *         security?: SecurityConfig,
 *         twig?: TwigConfig,
 *         monolog?: MonologConfig,
 *         webpack_encore?: WebpackEncoreConfig,
 *         doctrine?: DoctrineConfig,
 *         doctrine_migrations?: DoctrineMigrationsConfig,
 *         bazinga_js_translation?: BazingaJsTranslationConfig,
 *         fos_js_routing?: FosJsRoutingConfig,
 *         fos_http_cache?: FosHttpCacheConfig,
 *         liip_imagine?: LiipImagineConfig,
 *         nelmio_cors?: NelmioCorsConfig,
 *         oneup_flysystem?: OneupFlysystemConfig,
 *         knp_menu?: KnpMenuConfig,
 *         ibexa?: IbexaConfig,
 *         ibexa_io?: IbexaIoConfig,
 *         ibexa_rest?: IbexaRestConfig,
 *         ibexa_solr?: IbexaSolrConfig,
 *         ibexa_system_info?: IbexaSystemInfoConfig,
 *         ibexa_doctrine_schema?: IbexaDoctrineSchemaConfig,
 *         ibexa_design_engine?: IbexaDesignEngineConfig,
 *         ibexa_standard_design?: IbexaStandardDesignConfig,
 *         ibexa_fieldtype_richtext?: IbexaFieldtypeRichtextConfig,
 *         overblog_graphql?: OverblogGraphqlConfig,
 *         twig_extra?: TwigExtraConfig,
 *         babdev_pagerfanta?: BabdevPagerfantaConfig,
 *         lexik_jwt_authentication?: LexikJwtAuthenticationConfig,
 *         ibexa_twig_components?: IbexaTwigComponentsConfig,
 *         ibexa_messenger?: IbexaMessengerConfig,
 *         twig_component?: TwigComponentConfig,
 *         api_platform?: ApiPlatformConfig,
 *         ez_core_extra?: EzCoreExtraConfig,
 *         sentry?: SentryConfig,
 *         netgen_content_browser?: NetgenContentBrowserConfig,
 *         netgen_layouts?: NetgenLayoutsConfig,
 *         netgen_layouts_ibexa_site_api?: NetgenLayoutsIbexaSiteApiConfig,
 *         netgen_open_graph?: NetgenOpenGraphConfig,
 *         netgen_tags?: NetgenTagsConfig,
 *         ngsite?: NgsiteConfig,
 *         netgen_information_collection?: NetgenInformationCollectionConfig,
 *         netgen_ibexa_search_extra?: NetgenIbexaSearchExtraConfig,
 *         netgen_ibexa_admin_ui_extra?: NetgenIbexaAdminUiExtraConfig,
 *         netgen_toolbar?: NetgenToolbarConfig,
 *         netgen_ibexa_scheduled_visibility?: NetgenIbexaScheduledVisibilityConfig,
 *         ez_publish_legacy?: EzPublishLegacyConfig,
 *         ibexa_design_system_twig?: IbexaDesignSystemTwigConfig,
 *         exponential_platform_custom_tags?: ExponentialPlatformCustomTagsConfig,
 *     },
 *     "when@dev"?: array{
 *         imports?: ImportsConfig,
 *         parameters?: ParametersConfig,
 *         services?: ServicesConfig,
 *         router?: RouterConfig,
 *         cache?: CacheConfig,
 *         asset?: AssetConfig,
 *         serializer?: SerializerConfig,
 *         validation?: ValidationConfig,
 *         translation?: TranslationConfig,
 *         web_link?: WebLinkConfig,
 *         lock?: LockConfig,
 *         messenger?: MessengerConfig,
 *         semaphore?: SemaphoreConfig,
 *         workflow?: WorkflowConfig,
 *         remote_event?: RemoteEventConfig,
 *         html_sanitizer?: HtmlSanitizerConfig,
 *         type_info?: TypeInfoConfig,
 *         property_access?: PropertyAccessConfig,
 *         property_info?: PropertyInfoConfig,
 *         uid?: UidConfig,
 *         scheduler?: SchedulerConfig,
 *         json_streamer?: JsonStreamerConfig,
 *         asset_mapper?: AssetMapperConfig,
 *         rate_limiter?: RateLimiterConfig,
 *         webhook?: WebhookConfig,
 *         http_client?: HttpClientConfig,
 *         mailer?: MailerConfig,
 *         notifier?: NotifierConfig,
 *         key_management?: KeyManagementConfig,
 *         framework?: FrameworkConfig,
 *         security?: SecurityConfig,
 *         twig?: TwigConfig,
 *         web_profiler?: WebProfilerConfig,
 *         monolog?: MonologConfig,
 *         webpack_encore?: WebpackEncoreConfig,
 *         debug?: DebugConfig,
 *         doctrine?: DoctrineConfig,
 *         doctrine_migrations?: DoctrineMigrationsConfig,
 *         bazinga_js_translation?: BazingaJsTranslationConfig,
 *         fos_js_routing?: FosJsRoutingConfig,
 *         fos_http_cache?: FosHttpCacheConfig,
 *         liip_imagine?: LiipImagineConfig,
 *         nelmio_cors?: NelmioCorsConfig,
 *         oneup_flysystem?: OneupFlysystemConfig,
 *         knp_menu?: KnpMenuConfig,
 *         ibexa?: IbexaConfig,
 *         ibexa_io?: IbexaIoConfig,
 *         ibexa_rest?: IbexaRestConfig,
 *         ibexa_solr?: IbexaSolrConfig,
 *         ibexa_system_info?: IbexaSystemInfoConfig,
 *         ibexa_doctrine_schema?: IbexaDoctrineSchemaConfig,
 *         ibexa_design_engine?: IbexaDesignEngineConfig,
 *         ibexa_standard_design?: IbexaStandardDesignConfig,
 *         ibexa_fieldtype_richtext?: IbexaFieldtypeRichtextConfig,
 *         overblog_graphql?: OverblogGraphqlConfig,
 *         twig_extra?: TwigExtraConfig,
 *         babdev_pagerfanta?: BabdevPagerfantaConfig,
 *         lexik_jwt_authentication?: LexikJwtAuthenticationConfig,
 *         ibexa_twig_components?: IbexaTwigComponentsConfig,
 *         ibexa_messenger?: IbexaMessengerConfig,
 *         twig_component?: TwigComponentConfig,
 *         api_platform?: ApiPlatformConfig,
 *         ez_core_extra?: EzCoreExtraConfig,
 *         sentry?: SentryConfig,
 *         netgen_content_browser?: NetgenContentBrowserConfig,
 *         netgen_layouts?: NetgenLayoutsConfig,
 *         netgen_layouts_ibexa_site_api?: NetgenLayoutsIbexaSiteApiConfig,
 *         netgen_open_graph?: NetgenOpenGraphConfig,
 *         netgen_tags?: NetgenTagsConfig,
 *         ngsite?: NgsiteConfig,
 *         netgen_information_collection?: NetgenInformationCollectionConfig,
 *         netgen_ibexa_search_extra?: NetgenIbexaSearchExtraConfig,
 *         netgen_ibexa_admin_ui_extra?: NetgenIbexaAdminUiExtraConfig,
 *         netgen_toolbar?: NetgenToolbarConfig,
 *         netgen_ibexa_scheduled_visibility?: NetgenIbexaScheduledVisibilityConfig,
 *         ez_publish_legacy?: EzPublishLegacyConfig,
 *         ibexa_design_system_twig?: IbexaDesignSystemTwigConfig,
 *         exponential_platform_custom_tags?: ExponentialPlatformCustomTagsConfig,
 *     },
 *     "when@prod"?: array{
 *         imports?: ImportsConfig,
 *         parameters?: ParametersConfig,
 *         services?: ServicesConfig,
 *         router?: RouterConfig,
 *         cache?: CacheConfig,
 *         asset?: AssetConfig,
 *         serializer?: SerializerConfig,
 *         validation?: ValidationConfig,
 *         translation?: TranslationConfig,
 *         web_link?: WebLinkConfig,
 *         lock?: LockConfig,
 *         messenger?: MessengerConfig,
 *         semaphore?: SemaphoreConfig,
 *         workflow?: WorkflowConfig,
 *         remote_event?: RemoteEventConfig,
 *         html_sanitizer?: HtmlSanitizerConfig,
 *         type_info?: TypeInfoConfig,
 *         property_access?: PropertyAccessConfig,
 *         property_info?: PropertyInfoConfig,
 *         uid?: UidConfig,
 *         scheduler?: SchedulerConfig,
 *         json_streamer?: JsonStreamerConfig,
 *         asset_mapper?: AssetMapperConfig,
 *         rate_limiter?: RateLimiterConfig,
 *         webhook?: WebhookConfig,
 *         http_client?: HttpClientConfig,
 *         mailer?: MailerConfig,
 *         notifier?: NotifierConfig,
 *         key_management?: KeyManagementConfig,
 *         framework?: FrameworkConfig,
 *         security?: SecurityConfig,
 *         twig?: TwigConfig,
 *         monolog?: MonologConfig,
 *         webpack_encore?: WebpackEncoreConfig,
 *         doctrine?: DoctrineConfig,
 *         doctrine_migrations?: DoctrineMigrationsConfig,
 *         bazinga_js_translation?: BazingaJsTranslationConfig,
 *         fos_js_routing?: FosJsRoutingConfig,
 *         fos_http_cache?: FosHttpCacheConfig,
 *         liip_imagine?: LiipImagineConfig,
 *         nelmio_cors?: NelmioCorsConfig,
 *         oneup_flysystem?: OneupFlysystemConfig,
 *         knp_menu?: KnpMenuConfig,
 *         ibexa?: IbexaConfig,
 *         ibexa_io?: IbexaIoConfig,
 *         ibexa_rest?: IbexaRestConfig,
 *         ibexa_solr?: IbexaSolrConfig,
 *         ibexa_system_info?: IbexaSystemInfoConfig,
 *         ibexa_doctrine_schema?: IbexaDoctrineSchemaConfig,
 *         ibexa_design_engine?: IbexaDesignEngineConfig,
 *         ibexa_standard_design?: IbexaStandardDesignConfig,
 *         ibexa_fieldtype_richtext?: IbexaFieldtypeRichtextConfig,
 *         overblog_graphql?: OverblogGraphqlConfig,
 *         twig_extra?: TwigExtraConfig,
 *         babdev_pagerfanta?: BabdevPagerfantaConfig,
 *         lexik_jwt_authentication?: LexikJwtAuthenticationConfig,
 *         ibexa_twig_components?: IbexaTwigComponentsConfig,
 *         ibexa_messenger?: IbexaMessengerConfig,
 *         twig_component?: TwigComponentConfig,
 *         api_platform?: ApiPlatformConfig,
 *         ez_core_extra?: EzCoreExtraConfig,
 *         sentry?: SentryConfig,
 *         netgen_content_browser?: NetgenContentBrowserConfig,
 *         netgen_layouts?: NetgenLayoutsConfig,
 *         netgen_layouts_ibexa_site_api?: NetgenLayoutsIbexaSiteApiConfig,
 *         netgen_open_graph?: NetgenOpenGraphConfig,
 *         netgen_tags?: NetgenTagsConfig,
 *         ngsite?: NgsiteConfig,
 *         netgen_information_collection?: NetgenInformationCollectionConfig,
 *         netgen_ibexa_search_extra?: NetgenIbexaSearchExtraConfig,
 *         netgen_ibexa_admin_ui_extra?: NetgenIbexaAdminUiExtraConfig,
 *         netgen_toolbar?: NetgenToolbarConfig,
 *         netgen_ibexa_scheduled_visibility?: NetgenIbexaScheduledVisibilityConfig,
 *         ez_publish_legacy?: EzPublishLegacyConfig,
 *         ibexa_design_system_twig?: IbexaDesignSystemTwigConfig,
 *         exponential_platform_custom_tags?: ExponentialPlatformCustomTagsConfig,
 *     },
 *     "when@test"?: array{
 *         imports?: ImportsConfig,
 *         parameters?: ParametersConfig,
 *         services?: ServicesConfig,
 *         router?: RouterConfig,
 *         cache?: CacheConfig,
 *         asset?: AssetConfig,
 *         serializer?: SerializerConfig,
 *         validation?: ValidationConfig,
 *         translation?: TranslationConfig,
 *         web_link?: WebLinkConfig,
 *         lock?: LockConfig,
 *         messenger?: MessengerConfig,
 *         semaphore?: SemaphoreConfig,
 *         workflow?: WorkflowConfig,
 *         remote_event?: RemoteEventConfig,
 *         html_sanitizer?: HtmlSanitizerConfig,
 *         type_info?: TypeInfoConfig,
 *         property_access?: PropertyAccessConfig,
 *         property_info?: PropertyInfoConfig,
 *         uid?: UidConfig,
 *         scheduler?: SchedulerConfig,
 *         json_streamer?: JsonStreamerConfig,
 *         asset_mapper?: AssetMapperConfig,
 *         rate_limiter?: RateLimiterConfig,
 *         webhook?: WebhookConfig,
 *         http_client?: HttpClientConfig,
 *         mailer?: MailerConfig,
 *         notifier?: NotifierConfig,
 *         key_management?: KeyManagementConfig,
 *         framework?: FrameworkConfig,
 *         security?: SecurityConfig,
 *         twig?: TwigConfig,
 *         web_profiler?: WebProfilerConfig,
 *         monolog?: MonologConfig,
 *         webpack_encore?: WebpackEncoreConfig,
 *         doctrine?: DoctrineConfig,
 *         doctrine_migrations?: DoctrineMigrationsConfig,
 *         bazinga_js_translation?: BazingaJsTranslationConfig,
 *         fos_js_routing?: FosJsRoutingConfig,
 *         fos_http_cache?: FosHttpCacheConfig,
 *         liip_imagine?: LiipImagineConfig,
 *         nelmio_cors?: NelmioCorsConfig,
 *         oneup_flysystem?: OneupFlysystemConfig,
 *         knp_menu?: KnpMenuConfig,
 *         ibexa?: IbexaConfig,
 *         ibexa_io?: IbexaIoConfig,
 *         ibexa_rest?: IbexaRestConfig,
 *         ibexa_solr?: IbexaSolrConfig,
 *         ibexa_system_info?: IbexaSystemInfoConfig,
 *         ibexa_doctrine_schema?: IbexaDoctrineSchemaConfig,
 *         ibexa_design_engine?: IbexaDesignEngineConfig,
 *         ibexa_standard_design?: IbexaStandardDesignConfig,
 *         ibexa_fieldtype_richtext?: IbexaFieldtypeRichtextConfig,
 *         overblog_graphql?: OverblogGraphqlConfig,
 *         twig_extra?: TwigExtraConfig,
 *         babdev_pagerfanta?: BabdevPagerfantaConfig,
 *         lexik_jwt_authentication?: LexikJwtAuthenticationConfig,
 *         ibexa_twig_components?: IbexaTwigComponentsConfig,
 *         ibexa_messenger?: IbexaMessengerConfig,
 *         twig_component?: TwigComponentConfig,
 *         api_platform?: ApiPlatformConfig,
 *         ez_core_extra?: EzCoreExtraConfig,
 *         sentry?: SentryConfig,
 *         netgen_content_browser?: NetgenContentBrowserConfig,
 *         netgen_layouts?: NetgenLayoutsConfig,
 *         netgen_layouts_ibexa_site_api?: NetgenLayoutsIbexaSiteApiConfig,
 *         netgen_open_graph?: NetgenOpenGraphConfig,
 *         netgen_tags?: NetgenTagsConfig,
 *         ngsite?: NgsiteConfig,
 *         netgen_information_collection?: NetgenInformationCollectionConfig,
 *         netgen_ibexa_search_extra?: NetgenIbexaSearchExtraConfig,
 *         netgen_ibexa_admin_ui_extra?: NetgenIbexaAdminUiExtraConfig,
 *         netgen_toolbar?: NetgenToolbarConfig,
 *         netgen_ibexa_scheduled_visibility?: NetgenIbexaScheduledVisibilityConfig,
 *         ez_publish_legacy?: EzPublishLegacyConfig,
 *         ibexa_design_system_twig?: IbexaDesignSystemTwigConfig,
 *         exponential_platform_custom_tags?: ExponentialPlatformCustomTagsConfig,
 *     },
 *     ...<string, ExtensionType|array{ // extra keys must follow the when@%env% pattern or match an extension alias
 *         imports?: ImportsConfig,
 *         parameters?: ParametersConfig,
 *         services?: ServicesConfig,
 *         ...<string, ExtensionType>,
 *     }>
 * }
 */
final class App
{
    /**
     * @param ConfigType $config
     *
     * @psalm-return ConfigType
     */
    public static function config(array $config): array
    {
        /** @var ConfigType $config */
        $config = AppReference::config($config);

        return $config;
    }
}

namespace Symfony\Component\Routing\Loader\Configurator;

/**
 * This class provides array-shapes for configuring the routes of an application.
 *
 * Example:
 *
 *     ```php
 *     // config/routes.php
 *     namespace Symfony\Component\Routing\Loader\Configurator;
 *
 *     return Routes::config([
 *         'controllers' => [
 *             'resource' => 'routing.controllers',
 *         ],
 *     ]);
 *     ```
 *
 * @psalm-type RouteConfig = array{
 *     path: string|array<string,string>,
 *     controller?: string,
 *     template?: string,
 *     redirect_to_route?: string,
 *     redirect_to?: string,
 *     methods?: string|list<string>,
 *     requirements?: array<string,string>,
 *     defaults?: array<string,mixed>,
 *     options?: array<string,mixed>,
 *     host?: string|array<string,string>,
 *     schemes?: string|list<string>,
 *     condition?: string,
 *     add_condition?: string,
 *     locale?: string,
 *     format?: string,
 *     utf8?: bool,
 *     stateless?: bool,
 *     firewall?: string,
 * }
 * @psalm-type ImportConfig = array{
 *     resource: string,
 *     type?: string,
 *     exclude?: string|list<string>,
 *     prefix?: string|array<string,string>,
 *     name_prefix?: string,
 *     trailing_slash_on_root?: bool,
 *     controller?: string,
 *     methods?: string|list<string>,
 *     requirements?: array<string,string>,
 *     defaults?: array<string,mixed>,
 *     options?: array<string,mixed>,
 *     host?: string|array<string,string>,
 *     schemes?: string|list<string>,
 *     condition?: string,
 *     add_condition?: string,
 *     locale?: string,
 *     format?: string,
 *     utf8?: bool,
 *     stateless?: bool,
 *     firewall?: string,
 * }
 * @psalm-type AliasConfig = array{
 *     alias: string,
 *     deprecated?: array{package:string, version:string, message?:string},
 * }
 * @psalm-type RoutesConfig = array{
 *     "when@behat"?: array<string, RouteConfig|ImportConfig|AliasConfig>,
 *     "when@dev"?: array<string, RouteConfig|ImportConfig|AliasConfig>,
 *     "when@prod"?: array<string, RouteConfig|ImportConfig|AliasConfig>,
 *     "when@test"?: array<string, RouteConfig|ImportConfig|AliasConfig>,
 *     ...<string, RouteConfig|ImportConfig|AliasConfig>
 * }
 */
final class Routes
{
    /**
     * @param RoutesConfig $config
     *
     * @psalm-return RoutesConfig
     */
    public static function config(array $config): array
    {
        return $config;
    }
}
