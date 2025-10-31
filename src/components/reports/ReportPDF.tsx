import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import { ReportTemplate } from "@/services/businessService";

const styles = StyleSheet.create({
  page: {
    flexDirection: "column",
    backgroundColor: "#ffffff",
    padding: 30,
  },
  header: {
    marginBottom: 20,
    borderBottom: 1,
    borderBottomColor: "#cccccc",
    paddingBottom: 10,
  },
   title: {
     fontSize: 24,
     fontWeight: 700,
     color: "#2563eb",
     marginBottom: 10,
   },
  subtitle: {
    fontSize: 14,
    color: "#666666",
    marginBottom: 5,
  },
  section: {
    marginBottom: 20,
  },
   sectionTitle: {
     fontSize: 18,
     fontWeight: 700,
     color: "#1f2937",
     marginBottom: 10,
     borderBottom: 1,
     borderBottomColor: "#e5e7eb",
     paddingBottom: 5,
   },
  text: {
    fontSize: 12,
    lineHeight: 1.5,
    color: "#374151",
    marginBottom: 8,
  },
  metricRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
    paddingVertical: 2,
  },
  metricLabel: {
    fontSize: 11,
    color: "#6b7280",
  },
   metricValue: {
     fontSize: 11,
     fontWeight: 700,
     color: "#1f2937",
   },
  chartPlaceholder: {
    height: 200,
    backgroundColor: "#f3f4f6",
    border: 1,
    borderColor: "#d1d5db",
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 10,
  },
  chartText: {
    fontSize: 10,
    color: "#9ca3af",
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 30,
    right: 30,
    borderTop: 1,
    borderTopColor: "#e5e7eb",
    paddingTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    width: 80,
    height: 30,
  },
  footerText: {
    fontSize: 8,
    color: "#6b7280",
    textAlign: "right",
  },
  businessList: {
    marginBottom: 10,
  },
  businessItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3,
    borderBottom: 0.5,
    borderBottomColor: "#f3f4f6",
  },
  businessName: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#1f2937",
  },
  businessCategory: {
    fontSize: 9,
    color: "#6b7280",
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 10,
  },
  metricCard: {
    width: "48%",
    marginRight: "2%",
    marginBottom: 8,
    padding: 8,
    backgroundColor: "#f9fafb",
    borderRadius: 4,
  },
  metricTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: 4,
  },
});

interface ReportPDFProps {
  reportData: any;
  template: ReportTemplate;
}

const ReportPDF: React.FC<ReportPDFProps> = ({ reportData, template }) => {
  console.log("📄 ReportPDF: Rendering with data:", {
    businessesCount: reportData?.businesses?.length || 0,
    templateName: template?.name,
    templateSections: template?.sections?.length || 0
  });



  const renderSection = (section: any) => {
    switch (section.type) {
      case "text":
        if (section.data === "swotAnalyses" && reportData.swotAnalyses?.length > 0) {
          return (
            <View>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              {reportData.swotAnalyses.map((swot: any, index: number) => (
                <View key={index} style={{ marginBottom: 15 }}>
                  <Text style={styles.text}>
                    Business: {swot.businessName || "Business " + (index + 1)}
                  </Text>
                  <Text style={styles.text}>
                    Strengths: {swot.strengths?.join(", ") || "N/A"}
                  </Text>
                  <Text style={styles.text}>
                    Weaknesses: {swot.weaknesses?.join(", ") || "N/A"}
                  </Text>
                  <Text style={styles.text}>
                    Opportunities: {swot.opportunities?.join(", ") || "N/A"}
                  </Text>
                  <Text style={styles.text}>
                    Threats: {swot.threats?.join(", ") || "N/A"}
                  </Text>
                </View>
              ))}
            </View>
          );
        }
        return (
          <View>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.text}>{section.data}</Text>
          </View>
        );

      case "table":
        if (section.data === "businesses" && reportData.businesses?.length > 0) {
          return (
            <View>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.text}>
                Total businesses analyzed: {reportData.businesses.length}
              </Text>
              {reportData.businesses
                .slice(0, 10)
                .map((business: any, index: number) => (
                  <View key={index} style={styles.businessList}>
                    <View style={styles.businessItem}>
                      <Text style={styles.businessName}>
                        {business.name || "N/A"}
                      </Text>
                      <Text style={styles.businessCategory}>
                        {business.category || "N/A"}
                      </Text>
                    </View>
                  </View>
                ))}
              {reportData.businesses.length > 10 && (
                <Text style={styles.text}>
                  ... and {reportData.businesses.length - 10} more businesses
                </Text>
              )}
            </View>
          );
        }
        return (
          <View>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.text}>Table data: {section.data}</Text>
          </View>
        );

      case "metrics":
        if (section.data === "competitorMetrics" && reportData.competitorMetrics?.length > 0) {
          return (
            <View>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <View style={styles.metricsGrid}>
                {reportData.competitorMetrics
                  .slice(0, 6)
                  .map((competitor: any, index: number) => (
                    <View key={index} style={styles.metricCard}>
                      <Text style={styles.metricTitle}>
                        {competitor.name || "Competitor " + (index + 1)}
                      </Text>
                      <Text style={styles.text}>
                        Market Share:{" "}
                        {competitor.marketShare
                          ? competitor.marketShare.toFixed(1) + "%"
                          : "N/A"}
                      </Text>
                      <Text style={styles.text}>
                        Customer Satisfaction:{" "}
                        {competitor.customerSatisfaction
                          ? competitor.customerSatisfaction.toFixed(1) + "%"
                          : "N/A"}
                      </Text>
                      <Text style={styles.text}>
                        Brand Strength:{" "}
                        {competitor.brandStrength
                          ? competitor.brandStrength.toFixed(1) + "%"
                          : "N/A"}
                      </Text>
                    </View>
                  ))}
              </View>
            </View>
          );
        }
        return (
          <View>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.text}>Metrics data: {section.data}</Text>
          </View>
        );

      case "metrics":
        return (
          <View>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {Object.entries(section.data).map(([key, value]: [string, any]) => (
              <View key={key} style={styles.metricRow}>
                <Text style={styles.metricLabel}>
                  {key
                    .replace(/([A-Z])/g, " $1")
                    .replace(/^./, (str) => str.toUpperCase())}
                  :
                </Text>
                <Text style={styles.metricValue}>{String(value)}</Text>
              </View>
            ))}
          </View>
        );

      case "chart":
        if (section.data === "marketPositions" && reportData.marketPositions?.length > 0) {
          return (
            <View>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <View style={styles.chartPlaceholder}>
                <Text style={styles.chartText}>
                  Market Positioning Scatter Plot
                </Text>
                <Text style={styles.chartText}>
                  {reportData.marketPositions.length} businesses positioned
                </Text>
                <Text style={styles.text}>
                  X-axis: {section.config?.xAxis || "Price Positioning"}
                </Text>
                <Text style={styles.text}>
                  Y-axis: {section.config?.yAxis || "Quality/Service Level"}
                </Text>
              </View>
              <Text style={styles.text}>
                Business positions: {reportData.marketPositions.map((pos: any) => `${pos.name} (${pos.x}, ${pos.y})`).join(", ")}
              </Text>
            </View>
          );
        }
        return (
          <View>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.chartPlaceholder}>
              <Text style={styles.chartText}>
                Chart: {section.config?.chartType || "Data Visualization"}
              </Text>
              <Text style={styles.chartText}>
                Data points:{" "}
                {Array.isArray(section.data) ? section.data.length : "N/A"}
              </Text>
            </View>
          </View>
        );

      default:
        return (
          <View>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.text}>
              {typeof section.data === "object"
                ? JSON.stringify(section.data, null, 2)
                : String(section.data)}
            </Text>
          </View>
        );
    }
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>{template?.name || "StratEdge Report"}</Text>
          <Text style={styles.subtitle}>
            Generated on {new Date().toLocaleDateString()}
          </Text>
          <Text style={styles.subtitle}>
            Businesses Analyzed: {reportData?.businesses?.length || 0}
          </Text>
        </View>

        {/* Render template sections */}
        {template?.sections && template.sections.length > 0 ? (
          template.sections.map((section, index) => (
            <View key={`${section.id}-${index}`} style={styles.section}>
              {renderSection(section)}
            </View>
          ))
        ) : (
          /* Fallback content if no sections */
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Report Content</Text>
            <Text style={styles.text}>
              This PDF report contains analysis of {reportData?.businesses?.length || 0} businesses.
            </Text>
            {reportData?.businesses?.length > 0 && (
              <View>
                <Text style={styles.text}>Business List:</Text>
                {reportData.businesses.slice(0, 5).map((business: any, index: number) => (
                  <Text key={index} style={styles.text}>
                    • {business.name} ({business.category})
                  </Text>
                ))}
                {reportData.businesses.length > 5 && (
                  <Text style={styles.text}>
                    ... and {reportData.businesses.length - 5} more businesses
                  </Text>
                )}
              </View>
            )}
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>
            Generated by StratEdge Analytics - © {new Date().getFullYear()}
          </Text>
        </View>
      </Page>
    </Document>
  );
};

export default ReportPDF;
