/* Built by scripts/build_walkthrough.py from the run records named in each 'source'. Do not edit by hand. */
window.MEA_WALKTHROUGH = {
 "tabular": {
  "label": "Tabular · Breast Cancer",
  "modality": "tabular",
  "dataset": "Breast Cancer (Wisconsin)",
  "model": "TabNN",
  "question": "The model predicted the tumor to be malignant. Which input features were most responsible for this prediction?",
  "prediction": "malignant",
  "p0": 0.8842,
  "base": {
   "source": "baseline_outputs/Qwen3.6_tabular/complete_results/tabular/cancer_tabnn/q1/64/complete_results.json",
   "strategy": "hybrid",
   "strategy_reasoning": "A hybrid approach is chosen because while autonomous reasoning can provide domain context for the Wisconsin Breast Cancer dataset features, it cannot quantify the specific contribution of each feature to this individual prediction. Combining SHAP for robust, game-theoretic feature importance with LIME for local interpretability ensures a comprehensive and reliable explanation of the model's decision.",
   "tool_reasoning": "SHAP is selected for its ability to provide consistent, additive feature importance scores based on cooperative game theory, which is ideal for tabular data. LIME is included to offer a local, model-agnostic approximation that can validate SHAP's findings by explaining the prediction through a simpler, interpretable surrogate model.",
   "tools": [
    "shap",
    "lime"
   ],
   "tool_results": [
    {
     "tool": "shap",
     "name": "SHAP",
     "score_label": "SHAP value",
     "top": [
      {
       "name": "smoothness error",
       "value": 0.0643
      },
      {
       "name": "compactness error",
       "value": -0.0643
      },
      {
       "name": "mean smoothness",
       "value": 0.0486
      },
      {
       "name": "mean compactness",
       "value": -0.0486
      },
      {
       "name": "perimeter error",
       "value": 0.0437
      },
      {
       "name": "area error",
       "value": -0.0437
      }
     ]
    },
    {
     "tool": "lime",
     "name": "LIME",
     "score_label": "LIME weight",
     "top": [
      {
       "name": "mean concavity",
       "value": 0.1146
      },
      {
       "name": "worst radius",
       "value": 0.1138
      },
      {
       "name": "mean concave points",
       "value": 0.106
      },
      {
       "name": "mean perimeter",
       "value": 0.0984
      },
      {
       "name": "worst concave points",
       "value": 0.0982
      },
      {
       "name": "worst texture",
       "value": -0.0889
      }
     ]
    }
   ],
   "tasks": [
    {
     "type": "grounding",
     "query": "Identify the top 5 most clinically significant features in the Wisconsin Breast Cancer dataset that typically correlate with malignancy, such as 'mean concave points', 'worst radius', and 'mean perimeter'.",
     "explanation": "In the Wisconsin Breast Cancer dataset, malignancy is strongly correlated with increased cell size, irregularity, and complexity. 'Worst concave points' and 'mean concave points' are among the most significant predictors because malignant cells typically exhibit deeper indentations in their nuclei. 'Worst radius' and 'mean perimeter' reflect the overall size of the tumor, which tends to be larger in malignant cases. 'Mean perimeter' is also a key indicator of cell growth and irregularity.",
     "features": [
      "worst concave points",
      "worst radius",
      "mean concave points",
      "worst perimeter",
      "mean perimeter"
     ]
    },
    {
     "type": "reasoning",
     "query": "Explain the biological or geometric implication of high values in 'mean concavity' and 'worst texture' in the context of tumor malignancy.",
     "explanation": "The analysis confirms that high values in 'mean concavity' and 'worst texture' align with established medical knowledge regarding tumor malignancy. 'Mean concavity' captures the irregularity of the nuclear contour, a key feature of cancer cells where nuclei become indented and lobulated. 'Worst texture' reflects the heterogeneity of chromatin distribution, indicating genetic instability and disorganization typical of malignant cells. These features are critical discriminators because benign tumors generally maintain regular nuclear shapes and uniform chromatin patterns, whereas malignant tumors exhibit significant morphological and structural deviations."
    }
   ],
   "explanation": "The SHAP analysis identifies 'smoothness error' and 'mean smoothness' as the most influential positive features, while LIME highlights 'mean concavity' and 'worst radius' as top contributors. These features collectively reflect the increased size, irregularity, and nuclear complexity characteristic of malignant tumors in the Wisconsin Breast Cancer dataset.",
   "output": {
    "feature_keys": [
     "smoothness error",
     "mean smoothness",
     "perimeter error",
     "worst concavity",
     "concavity error",
     "mean concavity",
     "worst radius",
     "mean concave points"
    ]
   },
   "faith": {
    "score": 0.1079,
    "p0": 0.8842,
    "p1": 0.7763,
    "cls0": "malignant",
    "cls1": "malignant",
    "flipped": false,
    "ratio": 0.2667
   },
   "masked": {
    "mean smoothness": 0.0964,
    "mean concavity": 0.0888,
    "mean concave points": 0.0489,
    "perimeter error": 2.8661,
    "smoothness error": 0.007,
    "concavity error": 0.0319,
    "worst radius": 16.2692,
    "worst concavity": 0.2722
   }
  },
  "mea": {
   "source": "trained_outputs/Qwen3.6_tabular_withimage/complete_results/tabular/cancer_tabnn/q1/64/complete_results.json",
   "strategy": "tools",
   "strategy_reasoning": "Since the model is a complex neural network (TabNN) and we need precise, quantitative attribution scores to determine the most responsible features, autonomous reasoning is insufficient. Sensitivity analysis is ideal for tabular data as it provides clear, interpretable impact scores by measuring the change in prediction probability when each feature is ablated.",
   "tool_reasoning": "Sensitivity analysis (leave-one-out) is highly effective for tabular data because it directly measures the causal impact of each feature on the model's output by perturbing them. This method is model-agnostic, robust, and provides straightforward feature importance rankings based on probability changes, which directly answers which features are most responsible for the malignant prediction.",
   "tools": [
    "sensitivity_analysis"
   ],
   "tool_results": [
    {
     "tool": "sensitivity_analysis",
     "name": "Sensitivity analysis",
     "score_label": "probability drop when removed",
     "top": [
      {
       "name": "worst compactness",
       "value": 0.0502
      },
      {
       "name": "mean perimeter",
       "value": 0.0479
      },
      {
       "name": "worst symmetry",
       "value": 0.0445
      },
      {
       "name": "worst texture",
       "value": -0.0383
      },
      {
       "name": "mean concave points",
       "value": 0.0357
      },
      {
       "name": "worst concave points",
       "value": 0.0335
      }
     ]
    }
   ],
   "tasks": [],
   "explanation": "The sensitivity analysis indicates that 'worst compactness' has the highest probability drop when ablated, making it the most influential feature for the malignant prediction. Other top contributors include 'mean perimeter', 'worst symmetry', and 'mean concave points', which also show significant positive probability drops, suggesting they strongly support the model's classification.",
   "output": {
    "feature_keys": [
     "worst compactness",
     "mean perimeter",
     "worst symmetry",
     "mean concave points",
     "worst concave points",
     "worst radius",
     "mean area",
     "worst perimeter"
    ]
   },
   "faith": {
    "score": 0.3957,
    "p0": 0.8842,
    "p1": 0.4884,
    "cls0": "malignant",
    "cls1": "benign",
    "flipped": true,
    "ratio": 0.2667
   },
   "masked": {
    "mean perimeter": 91.969,
    "mean area": 654.8891,
    "mean concave points": 0.0489,
    "worst radius": 16.2692,
    "worst perimeter": 107.2612,
    "worst compactness": 0.2543,
    "worst concave points": 0.1146,
    "worst symmetry": 0.2901
   }
  },
  "features": {
   "mean radius": 18.05,
   "mean texture": 16.15,
   "mean perimeter": 120.2,
   "mean area": 1006.0,
   "mean smoothness": 0.1065,
   "mean compactness": 0.2146,
   "mean concavity": 0.1684,
   "mean concave points": 0.108,
   "mean symmetry": 0.2152,
   "mean fractal dimension": 0.06673,
   "radius error": 0.9806,
   "texture error": 0.5505,
   "perimeter error": 6.311,
   "area error": 134.8,
   "smoothness error": 0.00794,
   "compactness error": 0.05839,
   "concavity error": 0.04658,
   "concave points error": 0.0207,
   "symmetry error": 0.02591,
   "fractal dimension error": 0.007054,
   "worst radius": 22.39,
   "worst texture": 18.91,
   "worst perimeter": 150.1,
   "worst area": 1610.0,
   "worst smoothness": 0.1478,
   "worst compactness": 0.5634,
   "worst concavity": 0.3786,
   "worst concave points": 0.2102,
   "worst symmetry": 0.3751,
   "worst fractal dimension": 0.1108
  },
  "notes": {
   "question": "TabNN says malignant (p = 0.884). Which of the 30 features drove it?",
   "base_proposer": "Hedges: two knowledge tasks plus two attribution tools.",
   "base_tools": "The grounding task answers from medical knowledge, not from this model. SHAP and LIME disagree.",
   "base_actor": "Merges both rankings into eight features.",
   "base_check": "Barely moves the model: 0.884 → 0.776.",
   "mea_proposer": "Commits to one tool that measures this model directly.",
   "mea_tools": "Masks one feature at a time and records the drop.",
   "mea_actor": "Reports the features with the largest drops.",
   "mea_check": "0.884 → 0.488: the prediction flips to benign."
  }
 },
 "text": {
  "label": "Text · IMDB review",
  "modality": "text",
  "dataset": "IMDB",
  "model": "two-layer neural network",
  "question": "The model predicted the review to be negative. Which input features were most responsible for this prediction?",
  "prediction": "negative",
  "p0": 0.7527,
  "base": {
   "source": "baseline_outputs/Qwen3.6_text/complete_results/text/imdb_2layernn/q1/51/complete_results.json",
   "strategy": "hybrid",
   "strategy_reasoning": "A hybrid approach is chosen because LLMs excel at semantic reasoning and grounding specific phrases (like 'obscure horror' or 'unfriendliness') to sentiment, while external tools like LIME and SHAP provide robust, model-specific attribution scores that capture non-linear interactions and feature dependencies that pure reasoning might miss. Combining semantic grounding with statistical attribution ensures both interpretability for the user and technical accuracy regarding the model's internal mechanics.",
   "tool_reasoning": "LIME is selected for its ability to provide local, interpretable linear approximations of the model's behavior, which is intuitive for text. SHAP is included for its theoretically sound Shapley value contributions, ensuring fair attribution of feature importance. Sensitivity analysis (leave-one-out) is added to verify the causal impact of specific words by measuring the drop in confidence when they are removed, providing a robust sanity check against the other methods.",
   "tools": [
    "lime",
    "shap",
    "sensitivity_analysis"
   ],
   "tool_results": [
    {
     "tool": "lime",
     "name": "LIME",
     "score_label": "LIME weight",
     "top": [
      {
       "name": "uneasy",
       "value": 0.1633
      },
      {
       "name": "awhile",
       "value": 0.1004
      },
      {
       "name": "stay",
       "value": 0.0902
      },
      {
       "name": "Stalkers",
       "value": -0.0752
      },
      {
       "name": "weird",
       "value": -0.0594
      },
      {
       "name": "Blood",
       "value": 0.0574
      }
     ]
    },
    {
     "tool": "shap",
     "name": "SHAP",
     "score_label": "SHAP value",
     "top": [
      {
       "name": "for",
       "value": 0.1614
      },
      {
       "name": "the",
       "value": -0.1614
      },
      {
       "name": "uneasy",
       "value": 0.0857
      },
      {
       "name": "by",
       "value": -0.0857
      },
      {
       "name": "a",
       "value": -0.0504
      },
      {
       "name": "little",
       "value": 0.0504
      }
     ]
    },
    {
     "tool": "sensitivity_analysis",
     "name": "Sensitivity analysis",
     "score_label": "probability drop when removed",
     "top": [
      {
       "name": "uneasy",
       "value": 0.163
      },
      {
       "name": "awhile",
       "value": 0.1014
      },
      {
       "name": "stay",
       "value": 0.0852
      },
      {
       "name": "Stalkers?",
       "value": -0.0615
      },
      {
       "name": "Blood",
       "value": 0.0529
      },
      {
       "name": "weird.",
       "value": -0.0497
      }
     ]
    }
   ],
   "tasks": [
    {
     "type": "grounding",
     "query": "Identify specific text spans in the input that convey negative sentiment or horror-related themes (e.g., 'obscure horror', 'uneasy', 'unfriendliness', 'weird').",
     "explanation": "The analysis identifies four key text spans that contribute to the negative sentiment prediction. 'Obscure horror' sets a negative tone regarding the film's quality and genre. 'Uneasy' and 'unfriendliness' describe negative emotional states and social interactions experienced by the characters, which reflect poorly on the movie's atmosphere. Finally, 'weird' is used to describe a character in a way that suggests discomfort or strangeness, reinforcing the horror/negative theme.",
     "spans": [
      "obscure horror",
      "uneasy",
      "unfriendliness",
      "weird"
     ]
    },
    {
     "type": "reasoning",
     "query": "Explain why the identified spans contribute to a negative prediction, focusing on lexical cues and context.",
     "explanation": "The model likely classified this review as negative due to the presence of lexical cues associated with fear, discomfort, and criticism. Key phrases include 'obscure horror show' (implying low quality or niche appeal), 'unfriendliness of the locals' (negative social interaction), 'uneasy' (negative emotional state), and 'weird' (often used pejoratively in this context). The rhetorical question 'Who, or what, are the Blood Stalkers?' combined with the ominous tone suggests a lack of clarity or satisfaction with the plot. While the review is descriptive, the accumulation of negative sentiment words ('unfriendliness', 'uneasy', 'weird') outweighs any neutral or potentially positive descriptive elements, leading to a negative classification."
    },
    {
     "type": "comparison",
     "query": "Compare the semantically grounded negative phrases with the top-ranked tokens from the external tools to see if they align.",
     "explanation": "The model's prediction of 'negative' is statistically supported by its focus on tokens that carry strong negative semantic weight. The input text contains explicit negative descriptors such as 'unfriendliness', 'uneasy', and 'weird', as well as genre-specific terms like 'horror' and 'obscure' which, in the context of a review, often signal dissatisfaction or niche/unappealing content. The alignment between these high-impact negative tokens and the model's top features confirms that the model is correctly identifying the linguistic cues associated with a negative sentiment."
    }
   ],
   "explanation": "The model identified 'uneasy' and 'unfriendliness' as the most sensitive features, with 'uneasy' causing the largest probability drop when ablated. These terms, combined with 'obscure horror' and 'weird', provide the strongest lexical evidence for the negative sentiment classification.",
   "output": {
    "text_spans": [
     "obscure horror show",
     "uneasy",
     "unfriendliness",
     "weird"
    ]
   },
   "faith": {
    "score": 0.1527,
    "p0": 0.7527,
    "p1": 0.6,
    "cls0": "negative",
    "cls1": "negative",
    "flipped": false,
    "ratio": 0.1388
   },
   "removed": [
    [
     3,
     10
    ],
    [
     11,
     17
    ],
    [
     18,
     22
    ],
    [
     113,
     119
    ],
    [
     127,
     141
    ],
    [
     311,
     316
    ]
   ]
  },
  "mea": {
   "source": "trained_outputs/Qwen3.6_text_withImage/complete_results/text/imdb_2layernn/q1/51/complete_results.json",
   "strategy": "tools",
   "strategy_reasoning": "Autonomous reasoning may struggle to precisely quantify the marginal contribution of each token to the model's specific probability output. Using a rigorous attribution method like sensitivity_analysis will provide clear, quantitative evidence of which words most significantly decrease the negative class probability when removed.",
   "tool_reasoning": "Sensitivity analysis (leave-one-out) provides intuitive and robust importance scores by directly measuring the change in prediction confidence when each word is masked, making it easy to identify the most responsible features for the negative classification.",
   "tools": [
    "sensitivity_analysis"
   ],
   "tool_results": [
    {
     "tool": "sensitivity_analysis",
     "name": "Sensitivity analysis",
     "score_label": "probability drop when removed",
     "top": [
      {
       "name": "uneasy",
       "value": 0.163
      },
      {
       "name": "awhile",
       "value": 0.1014
      },
      {
       "name": "stay",
       "value": 0.0852
      },
      {
       "name": "Stalkers?",
       "value": -0.0615
      },
      {
       "name": "Blood",
       "value": 0.0529
      },
      {
       "name": "weird.",
       "value": -0.0497
      }
     ]
    }
   ],
   "tasks": [],
   "explanation": "The sensitivity analysis indicates that the word 'uneasy' has the highest probability drop when ablated, making it the most significant feature for the negative prediction. Other contributing words include 'awhile', 'stay', 'Blood', 'cabin', and 'village', which also show positive probability drops, suggesting they support the negative classification.",
   "output": {
    "text_spans": [
     "uneasy",
     "awhile",
     "stay",
     "Blood",
     "cabin",
     "village"
    ]
   },
   "faith": {
    "score": 0.5348,
    "p0": 0.7527,
    "p1": 0.2179,
    "cls0": "negative",
    "cls1": "positive",
    "flipped": true,
    "ratio": 0.1041
   },
   "removed": [
    [
     61,
     65
    ],
    [
     81,
     86
    ],
    [
     113,
     119
    ],
    [
     179,
     184
    ],
    [
     201,
     207
    ],
    [
     254,
     261
    ]
   ]
  },
  "text": "An obscure horror show filmed in the Everglades. Two couples stay overnight in a cabin after being made a little uneasy by the unfriendliness of the locals. Who, or what, are the Blood Stalkers? After awhile they find out. Watch for the character of the village idiot who clucks like a chicken, he certainly is weird.",
  "notes": {
   "question": "The model says negative (p = 0.753). Which words drove it?",
   "base_proposer": "A grounding task for negative-sounding phrases, plus three tools.",
   "base_tools": "LIME and sensitivity analysis agree on “uneasy”, “awhile”, “stay”. “weird” pushes the other way.",
   "base_actor": "Picks what sounds negative to a person. Only “uneasy” is backed by the tools; “weird” works against the prediction.",
   "base_check": "Only 0.753 → 0.600; still negative.",
   "mea_proposer": "Sensitivity analysis alone.",
   "mea_tools": "Deletes one word at a time and records the drop.",
   "mea_actor": "Reports the words the model actually uses, even odd ones like “cabin”. Less intuitive, more faithful.",
   "mea_check": "0.753 → 0.218: the prediction flips to positive."
  }
 },
 "vision": {
  "label": "Vision · CUB-200 bird",
  "modality": "vision",
  "dataset": "CUB-200-2011",
  "model": "ResNet-50",
  "question": "The model predicted the image as 003.Sooty_Albatross. Which part of the input was most responsible for the model’s prediction?",
  "prediction": "Sooty Albatross",
  "p0": 0.8769,
  "base": {
   "source": "baseline_outputs/Qwen35B_VL_vision_withImage/complete_results/vision/cub_resnet/q1/82/complete_results.json",
   "strategy": "hybrid",
   "strategy_reasoning": "A hybrid strategy is optimal because external XAI tools provide precise, model-specific spatial attribution maps, while autonomous analysis adds semantic grounding to interpret these regions in the context of the target class. Combining both ensures that the identified regions are not only mathematically important to the model but also semantically meaningful as distinguishing features of a Sooty Albatross.",
   "tool_reasoning": "GradCAM is highly effective for CNN architectures like ResNet, providing class-discriminative localization. Integrated Gradients and SmoothGrad offer stable, pixel-level attributions that reduce noise and highlight fine-grained features. LIME complements these by segmenting the image into superpixels, offering a model-agnostic view of region importance that aligns well with human-perceived object boundaries.",
   "tools": [
    "gradcam",
    "integrated_gradients",
    "smoothgrad",
    "lime"
   ],
   "tool_results": [
    {
     "tool": "gradcam",
     "name": "Grad-CAM",
     "score_label": "",
     "box": [
      100,
      78,
      129,
      110
     ],
     "image": "static/walkthrough/vision_base_gradcam.png"
    },
    {
     "tool": "integrated_gradients",
     "name": "Integrated Gradients",
     "score_label": "attribution",
     "box": [
      34,
      21,
      183,
      188
     ],
     "image": "static/walkthrough/vision_base_integrated_gradients.png"
    },
    {
     "tool": "smoothgrad",
     "name": "SmoothGrad",
     "score_label": "",
     "box": [
      86,
      42,
      152,
      179
     ],
     "image": "static/walkthrough/vision_base_smoothgrad.png"
    },
    {
     "tool": "lime",
     "name": "LIME",
     "score_label": "LIME weight",
     "box": [
      72,
      96,
      167,
      144
     ],
     "image": "static/walkthrough/vision_base_lime.png"
    }
   ],
   "tasks": [
    {
     "type": "grounding",
     "query": "Identify and describe the key visual features of the bird in the image that align with the characteristics of a Sooty Albatross.",
     "explanation": "The identified regions highlight the primary morphological features that align with a Sooty Albatross: dark overall plumage, a prominent pale eye-ring, a large pinkish-gray beak with a dark tip, and elongated wings. These visual cues strongly support the model's high-confidence prediction (87.69%) and differentiate it from closely related species like the Black-footed or Laysan Albatross, which typically display more white on the head or distinctively different beak coloration.",
     "spans": []
    },
    {
     "type": "reasoning",
     "query": "Explain how the identified visual features specifically differentiate a Sooty Albatross from similar seabirds like the Black-footed or Laysan Albatross.",
     "explanation": "The high-confidence prediction (87.69%) for Sooty Albatross is driven by the convergence of three key morphological traits: near-uniform dark plumage that eliminates the white head/body pattern of closely related species, a large and heavy body frame indicative of the largest albatross species, and a distinctive robust, yellowish-pink beak with a black tip. These features collectively override the visual similarities to Black-footed and Laysan Albatross, which typically exhibit contrasting white and dark plumage patterns and smaller, more delicate bills."
    },
    {
     "type": "comparison",
     "query": "Compare the spatial attribution maps from XAI tools with the semantically grounded regions to verify alignment.",
     "explanation": "The spatial attribution maps concentrate on the head, bill, wings, and tail, which are the primary morphological features used to distinguish Sooty Albatross from similar species. The spatial overlap between high-attribution scores and these semantically grounded regions confirms that the model's prediction is driven by biologically meaningful visual evidence rather than background noise or dataset biases."
    }
   ],
   "explanation": "The head and bill region is the most responsible part as it contains the primary diagnostic traits for a Sooty Albatross, specifically the robust pale bill with a dark tip and dark head plumage. These features strongly differentiate the species from similar albatrosses and align with the high attention scores concentrated in this area by GradCAM, SmoothGrad, and LIME.",
   "output": {
    "bounding_box": [
     75,
     25,
     145,
     95
    ]
   },
   "faith": {
    "score": 0.0,
    "p0": 0.8769,
    "p1": 0.8794,
    "cls0": "Sooty Albatross",
    "cls1": "Sooty Albatross",
    "flipped": false,
    "ratio": 0.0977
   },
   "masked_image": "static/walkthrough/vision_base_masked.png"
  },
  "mea": {
   "source": "trained_outputs/Qwen3.6_vision_withImage/complete_results/vision/cub_resnet/q1/82/complete_results.json",
   "strategy": "tools",
   "strategy_reasoning": "Autonomous visual reasoning may lack the precision required to identify subtle pixel-level contributions that drive the model's high-confidence prediction. Using a robust gradient-based method like smoothgrad will provide a clear, noise-reduced saliency map that accurately highlights the most influential spatial regions for this specific prediction.",
   "tool_reasoning": "SmoothGrad is selected because it reduces noise in gradient-based attributions by averaging over multiple noisy copies of the input. This results in smoother and more stable saliency maps compared to standard gradient methods, making it easier to identify the most responsible spatial regions for the model's prediction.",
   "tools": [
    "smoothgrad"
   ],
   "tool_results": [
    {
     "tool": "smoothgrad",
     "name": "SmoothGrad",
     "score_label": "",
     "box": [
      83,
      42,
      140,
      175
     ],
     "image": "static/walkthrough/vision_mea_smoothgrad.png"
    }
   ],
   "tasks": [],
   "explanation": "The SmoothGrad analysis identifies the region with coordinates [83, 42, 140, 175] as having the highest attention scores, indicating it contains the most salient features for the prediction. This area likely captures the distinctive visual characteristics of the Sooty Albatross that drove the model's high-confidence classification.",
   "output": {
    "bounding_box": [
     83,
     42,
     140,
     175
    ]
   },
   "faith": {
    "score": 0.8576,
    "p0": 0.8769,
    "p1": 0.0192,
    "cls0": "Sooty Albatross",
    "cls1": "Western Wood Pewee",
    "flipped": true,
    "ratio": 0.1511
   },
   "masked_image": "static/walkthrough/vision_mea_masked.png"
  },
  "image": "static/walkthrough/vision_input.png",
  "image_size": 224,
  "notes": {
   "question": "ResNet-50 says Sooty Albatross (p = 0.877). Which region drove it?",
   "base_proposer": "Hedges: three language-model tasks plus four attribution tools.",
   "base_tools": "The language model boxes the “head” at [80, 50, 130, 100], which is the upper wing. SmoothGrad peaks lower, on the real head and neck.",
   "base_actor": "Boxes the upper wing as “head and bill” and says the maps agree. Only 17% of SmoothGrad's strongest pixels fall inside.",
   "base_check": "No effect: 0.877 → 0.879; still Sooty Albatross.",
   "mea_proposer": "SmoothGrad alone.",
   "mea_tools": "SmoothGrad peaks on the head and neck.",
   "mea_actor": "Answers with SmoothGrad's box: 15% of the image.",
   "mea_check": "0.877 → 0.019: the model now says Western Wood Pewee. A small box (15% of the image; untrained: 10%), placed where the model looks."
  }
 }
};
