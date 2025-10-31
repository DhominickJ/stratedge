import { NextRequest, NextResponse } from 'next/server';
import React from 'react';
import { Document, Page, Text, View, Image, StyleSheet, Svg, Rect, Circle, Path, G } from '@react-pdf/renderer';
import { renderToBuffer } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 12,
    fontFamily: 'Helvetica',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    borderBottom: 1,
    borderBottomColor: '#ccc',
    paddingBottom: 10,
  },
  logo: {
    width: 50,
    height: 50,
    marginRight: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  chartContainer: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 5,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  insightItem: {
    fontSize: 11,
    marginBottom: 3,
    lineHeight: 1.4,
  },
  distributionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  distributionItem: {
    width: '48%',
    marginBottom: 15,
    padding: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 5,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  businessItem: {
    fontSize: 10,
    marginBottom: 2,
    color: '#555',
  },
});

// Chart generation functions
const generateCategoryChartData = (businesses: any[]) => {
  const categoryCounts: { [key: string]: number } = {};
  businesses.forEach((business: any) => {
    const category = business.category || 'Other';
    categoryCounts[category] = (categoryCounts[category] || 0) + 1;
  });

  return Object.entries(categoryCounts)
    .map(([category, count]) => ({
      category: category.charAt(0).toUpperCase() + category.slice(1),
      count,
      percentage: ((count / businesses.length) * 100).toFixed(1),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8); // Top 8 categories
};

const BarChartComponent = ({ data }: { data: any[] }) => {
  if (!data || data.length === 0) return null;

  const chartWidth = 400;
  const chartHeight = 150;
  const barWidth = Math.max(20, (chartWidth - 40) / data.length - 5);
  const maxCount = Math.max(...data.map(d => d.count));

  const chartElements = [
    React.createElement(Svg, { width: chartWidth, height: chartHeight }, [
      // Grid lines
      ...[0, 1, 2, 3, 4].map(i =>
        React.createElement(G, { key: i }, [
          React.createElement(Path, {
            d: `M 30 ${chartHeight - 20 - (i * (chartHeight - 40) / 4)} L ${chartWidth - 10} ${chartHeight - 20 - (i * (chartHeight - 40) / 4)}`,
            stroke: "#e0e0e0",
            strokeWidth: 0.5
          })
        ])
      ),
      // Bars
      ...data.map((item: any, index: number) => {
        const barHeight = (item.count / maxCount) * (chartHeight - 40);
        const x = 35 + index * (barWidth + 5);
        const y = chartHeight - 20 - barHeight;

        return React.createElement(Rect, {
          key: index,
          x,
          y,
          width: barWidth,
          height: barHeight,
          fill: `hsl(${(index * 137.5) % 360}, 70%, 50%)`
        });
      })
    ])
  ];

  // Labels below chart
  if (data.length > 0) {
    chartElements.push(
      React.createElement(View, { style: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 5 } }, [
        ...data.map((item: any, index: number) =>
          React.createElement(Text, {
            key: index,
            style: { fontSize: 8, textAlign: 'center', width: barWidth + 5 }
          }, item.category.length > 8 ? item.category.substring(0, 8) + '...' : item.category)
        )
      ])
    );
  }

  return React.createElement(View, { style: { margin: '0 auto' } }, chartElements);
};

const PieChartComponent = ({ data }: { data: any[] }) => {
  if (!data || data.length === 0) return null;

  const radius = 60;
  const centerX = 100;
  const centerY = 80;
  const total = data.reduce((sum, item) => sum + item.count, 0);

  let currentAngle = 0;

  const pieElements = [
    React.createElement(Svg, { width: 200, height: 160 }, [
      // Pie slices
      ...data.map((item: any, index: number) => {
        const percentage = item.count / total;
        const angle = percentage * 360;
        const startAngle = currentAngle;
        const endAngle = currentAngle + angle;
        currentAngle = endAngle;

        // Convert angles to radians
        const startRad = (startAngle * Math.PI) / 180;
        const endRad = (endAngle * Math.PI) / 180;

        // Calculate path
        const x1 = centerX + radius * Math.cos(startRad);
        const y1 = centerY + radius * Math.sin(startRad);
        const x2 = centerX + radius * Math.cos(endRad);
        const y2 = centerY + radius * Math.sin(endRad);

        const largeArcFlag = angle > 180 ? 1 : 0;

        const pathData = [
          `M ${centerX} ${centerY}`,
          `L ${x1} ${y1}`,
          `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
          'Z'
        ].join(' ');

        return React.createElement(Path, {
          key: index,
          d: pathData,
          fill: `hsl(${(index * 137.5) % 360}, 70%, 50%)`,
          stroke: "#fff",
          strokeWidth: 1
        });
      })
    ])
  ];

  // Legend
  if (data.length > 0) {
    pieElements.push(
      React.createElement(View, { style: { marginTop: 10 } }, [
        ...data.slice(0, 6).map((item: any, index: number) =>
          React.createElement(View, {
            key: index,
            style: { flexDirection: 'row', alignItems: 'center', marginBottom: 3 }
          }, [
            React.createElement(View, {
              style: {
                width: 8,
                height: 8,
                backgroundColor: `hsl(${(index * 137.5) % 360}, 70%, 50%)`,
                marginRight: 5
              }
            }),
            React.createElement(Text, { style: { fontSize: 8 } }, `${item.category}: ${item.percentage}%`)
          ])
        )
      ])
    );
  }

  return React.createElement(View, { style: { alignItems: 'center' } }, pieElements);
};

export async function POST(request: NextRequest) {
  try {
    console.log("📡 API: Received generate-report request");

    const body = await request.json();
    const { template, reportData, userId } = body;

    console.log("📡 API: Request body parsed", { templateId: template?.id, userId });

    // Validate template structure
    if (!template.sections || !Array.isArray(template.sections)) {
      console.log("❌ API: Invalid template structure");
      console.log("Template sections:", template.sections);
      return NextResponse.json({
        error: 'Template must have a valid sections array'
      }, { status: 400 });
    }

    // Ensure we have a valid template
    let finalTemplate = template;
    if (!template.sections || template.sections.length === 0) {
      finalTemplate = {
        id: "fallback",
        name: "Report",
        type: "report",
        sections: [
          {
            id: "summary",
            title: "Report Summary",
            type: "text",
            data: `This report contains analysis of ${reportData?.businesses?.length || 0} businesses.`,
            config: {}
          }
        ],
        createdAt: new Date(),
        userId: userId
      };
    }

    let pdfBuffer: Buffer;
    try {
      // Check if this is a SWOT-specific report
      const isSWOTReport = template.type === 'swot';

      // Build PDF content step by step
      const pdfContent: any[] = [];

      // Header (logo commented out for now)
      pdfContent.push(
        React.createElement(View, { style: styles.header }, [
          // React.createElement(Image, {
          //   style: styles.logo,
          //   src: `http://localhost:3002/assets/stratedge-logo.svg`
          // }),
          React.createElement(View, {}, [
            React.createElement(Text, { style: styles.title }, finalTemplate.name),
            React.createElement(Text, { style: styles.subtitle }, `Generated on ${new Date().toLocaleDateString()}`),
          ])
        ])
      );

      // Executive Summary
      pdfContent.push(
        React.createElement(View, { style: styles.section }, [
          React.createElement(Text, { style: styles.sectionTitle }, "Executive Summary"),
          React.createElement(Text, {}, isSWOTReport
            ? `This SWOT analysis report provides a comprehensive evaluation of the selected business's strategic position, including internal strengths and weaknesses, and external opportunities and threats.`
            : `This comprehensive business intelligence report analyzes ${(reportData?.businesses?.length || 0)} businesses in the target area. The analysis includes competitor metrics, SWOT evaluations, market positioning, and strategic recommendations.`)
        ])
      );

      // Market Insights Chart (Text-based representation)
      if (reportData?.intelligence) {
        const insightsContent = [
          React.createElement(Text, { style: styles.chartTitle }, "Market Intelligence Summary"),
          React.createElement(Text, { style: { fontSize: 12, marginBottom: 8, fontWeight: 'bold' } }, `Industry: ${reportData.intelligence.industry || 'N/A'}`),
          React.createElement(Text, { style: { fontSize: 12, marginBottom: 8 } }, `Total Market Size: $${(reportData.intelligence.totalMarketSize || 0).toLocaleString()}M`),
          React.createElement(Text, { style: { fontSize: 12, marginBottom: 10 } }, `Growth Rate: ${(reportData.intelligence.growthRate || 0).toFixed(1)}% annually`),

          React.createElement(Text, { style: { fontSize: 13, fontWeight: 'bold', marginBottom: 5, marginTop: 10 } }, "Key Market Trends:")
        ];

        // Add market trends
        if (reportData.intelligence.marketTrends) {
          reportData.intelligence.marketTrends.slice(0, 5).forEach((trend: string, index: number) => {
            insightsContent.push(React.createElement(Text, { key: `trend-${index}`, style: styles.insightItem }, `• ${trend}`));
          });
        }

        insightsContent.push(React.createElement(Text, { style: { fontSize: 13, fontWeight: 'bold', marginBottom: 5, marginTop: 10 } }, "Emerging Opportunities:"));

        // Add opportunities
        if (reportData.intelligence.opportunities) {
          reportData.intelligence.opportunities.slice(0, 4).forEach((opportunity: string, index: number) => {
            insightsContent.push(React.createElement(Text, { key: `opp-${index}`, style: styles.insightItem }, `• ${opportunity}`));
          });
        }

        insightsContent.push(React.createElement(Text, { style: { fontSize: 13, fontWeight: 'bold', marginBottom: 5, marginTop: 10 } }, "Potential Threats:"));

        // Add threats
        if (reportData.intelligence.emergingThreats) {
          reportData.intelligence.emergingThreats.slice(0, 3).forEach((threat: string, index: number) => {
            insightsContent.push(React.createElement(Text, { key: `threat-${index}`, style: styles.insightItem }, `• ${threat}`));
          });
        }

        pdfContent.push(
          React.createElement(View, { style: styles.section }, [
            React.createElement(Text, { style: styles.sectionTitle }, "Market Insights Overview"),
            React.createElement(View, { style: styles.chartContainer }, insightsContent)
          ])
        );
      }

      // Business Distribution Overview with Charts
      if (reportData?.businesses && reportData.businesses.length > 0) {
        const categoryChartData = generateCategoryChartData(reportData.businesses);

        // Add charts section
        pdfContent.push(
          React.createElement(View, { style: styles.section }, [
            React.createElement(Text, { style: styles.sectionTitle }, "Business Distribution Analysis"),

            // Bar Chart
            React.createElement(View, { style: styles.chartContainer }, [
              React.createElement(Text, { style: styles.chartTitle }, "Business Count by Category"),
              React.createElement(BarChartComponent, { data: categoryChartData })
            ]),

            // Pie Chart
            React.createElement(View, { style: styles.chartContainer }, [
              React.createElement(Text, { style: styles.chartTitle }, "Market Share Distribution"),
              React.createElement(PieChartComponent, { data: categoryChartData })
            ]),

            // Summary statistics
            React.createElement(View, { style: { marginTop: 15 } }, [
              React.createElement(Text, { style: { fontSize: 12, fontWeight: 'bold', marginBottom: 8 } }, "Key Statistics:"),
              React.createElement(Text, { style: { fontSize: 10, marginBottom: 3 } }, `• Total Businesses: ${reportData.businesses.length}`),
              React.createElement(Text, { style: { fontSize: 10, marginBottom: 3 } }, `• Business Categories: ${categoryChartData.length}`),
              React.createElement(Text, { style: { fontSize: 10, marginBottom: 3 } }, `• Dominant Category: ${categoryChartData[0]?.category || 'N/A'} (${categoryChartData[0]?.percentage || '0'}%)`),
              React.createElement(Text, { style: { fontSize: 10, marginBottom: 3 } }, `• Average per Category: ${(reportData.businesses.length / categoryChartData.length).toFixed(1)} businesses`)
            ])
          ])
        );

        // Detailed category breakdown (text-based)
        const sortedCategories = Object.entries(
          reportData.businesses.reduce((acc: any, business: any) => {
            const category = business.category || 'Other';
            if (!acc[category]) acc[category] = [];
            acc[category].push(business);
            return acc;
          }, {})
        )
          .sort(([, a]: any, [, b]: any) => b.length - a.length)
          .slice(0, 5); // Show top 5 categories

        const distributionItems = sortedCategories.map(([category, businesses]: any, index: number) => {
          const categoryContent = [
            React.createElement(Text, { style: styles.categoryTitle }, `${category} (${businesses.length} businesses)`)
          ];

          // Add top businesses
          businesses.slice(0, 2).forEach((business: any, i: number) => {
            categoryContent.push(
              React.createElement(Text, { key: i, style: styles.businessItem }, `• ${business.name} (${business.rating ? business.rating + '★' : 'N/A'})`)
            );
          });

          // Add "and more" if there are additional businesses
          if (businesses.length > 2) {
            categoryContent.push(
              React.createElement(Text, { style: [styles.businessItem, { fontStyle: 'italic' }] }, `...and ${businesses.length - 2} more`)
            );
          }

          return React.createElement(View, { key: index, style: styles.distributionItem }, categoryContent);
        });

        pdfContent.push(
          React.createElement(View, { style: styles.section }, [
            React.createElement(Text, { style: styles.sectionTitle }, "Top Categories Breakdown"),
            React.createElement(View, { style: styles.distributionGrid }, distributionItems)
          ])
        );
      }

      // Create the PDF document
      const pdfDocument = React.createElement(Document, {}, [
        React.createElement(Page, { size: "A4", style: styles.page }, pdfContent)
      ]);

      pdfBuffer = await renderToBuffer(pdfDocument);
    } catch (pdfError) {
      console.error("PDF rendering failed:", pdfError);
      throw new Error(`PDF rendering failed: ${pdfError instanceof Error ? pdfError.message : 'Unknown PDF error'}`);
    }

    // In a real application, you would upload this to cloud storage
    // For now, we'll return a data URL
    const pdfDataUrl = `data:application/pdf;base64,${pdfBuffer.toString('base64')}`;
    console.log("📄 API: Created data URL, length:", pdfDataUrl.length);

    const filename = `${template.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
    console.log("📄 API: Generated filename:", filename);

    console.log("📡 API: Sending response");
    return NextResponse.json({
      downloadUrl: pdfDataUrl,
      filename: filename
    });
  } catch (error) {
    console.error('❌ API: Error generating PDF report:', error);
    return NextResponse.json({
      error: 'Failed to generate PDF report',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}